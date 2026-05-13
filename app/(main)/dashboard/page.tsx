import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Library,
  Play,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getSiteSettings } from "@/lib/settings";
import { getStreakData } from "@/lib/streaks";
import { getCachedBooks } from "@/lib/cached-queries";
import { getTotalQuestionCount, isHiddenFromStorefront, matchesAcademicGoal } from "@/lib/catalog";
import ProgressBar from "@/components/ui/ProgressBar";
import Button from "@/components/ui/Button";
import StreakCounter from "@/components/ui/StreakCounter";
import BundlePurchaseButton from "@/components/purchase/BundlePurchaseButton";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";
import type { AcademicGoal } from "@/types";

export const metadata: Metadata = { title: "Dashboard | MCQ360" };

type BundleInfo =
  | { type: "MDCAT_BUNDLE"; price: number }
  | { type: "ECAT_BUNDLE"; price: number }
  | { type: "NET_BUNDLE"; price: number }
  | { type: "FULL_ACCESS"; price: number };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const preferredGoal = session.user.academicGoals?.[0] ?? null;
  const siteSettings = await getSiteSettings();

  const bundleInfo = getBundleInfo(preferredGoal, siteSettings);

  const [
    totalAttempts,
    correctAttempts,
    recentAttempts,
    uniqueChaptersResult,
    weakChaptersRaw,
    activeSession,
    streakData,
    accessibleBookIds,
  ] = await Promise.all([
    prisma.userAttempt.count({ where: { userId } }),
    prisma.userAttempt.count({ where: { userId, isCorrect: true } }),
    prisma.userAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        question: {
          include: { chapter: { include: { book: true } } },
        },
      },
    }),
    prisma.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(DISTINCT q."chapterId") AS count
      FROM "UserAttempt" ua
      JOIN "Question" q ON q.id = ua."questionId"
      WHERE ua."userId" = ${userId}
    `,
    prisma.$queryRaw<
      { chapterId: string; name: string; bookId: string; subject: string; correct: bigint; total: bigint }[]
    >`
      SELECT
        q."chapterId",
        ch.name,
        ch."bookId",
        s.name AS subject,
        COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
        COUNT(*) AS total
      FROM "UserAttempt" ua
      JOIN "Question" q ON q.id = ua."questionId"
      JOIN "Chapter" ch ON ch.id = q."chapterId"
      JOIN "Book" b ON b.id = ch."bookId"
      JOIN "Subject" s ON s.id = b."subjectId"
      WHERE ua."userId" = ${userId}
      GROUP BY q."chapterId", ch.name, ch."bookId", s.name
      HAVING COUNT(*) >= 3
        AND (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) < 0.60
      ORDER BY
        (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) ASC
      LIMIT 4
    `,
    prisma.practiceSession.findFirst({
      where: {
        userId,
        isComplete: false,
        lastActiveAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { lastActiveAt: "desc" },
      include: {
        chapter: {
          include: { book: true },
        },
      },
    }),
    getStreakData(userId),
    getUserAccessibleBookIds(userId, session.user.role),
  ]);

  const hasAccess = accessibleBookIds.size > 0;
  const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
  const uniqueChapters = Number(uniqueChaptersResult[0]?.count ?? 0);
  const firstName = session.user.name?.split(" ")[0] || "Student";
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const weakChapters = weakChaptersRaw.map((chapter) => ({
    chapterId: chapter.chapterId,
    bookId: chapter.bookId,
    name: chapter.name,
    subject: chapter.subject,
    accuracy: Math.round((Number(chapter.correct) / Number(chapter.total)) * 100),
  }));

  const recentChapterEntries = recentAttempts
    .filter((attempt) => attempt.question?.chapter?.book)
    .reduce<typeof recentAttempts>((items, attempt) => {
      const alreadyIncluded = items.some((item) => item.question.chapterId === attempt.question.chapterId);
      if (alreadyIncluded) return items;
      if (activeSession && attempt.question.chapterId === activeSession.chapterId) return items;
      items.push(attempt);
      return items;
    }, [])
    .slice(0, 3);

  const isFirstTimeUser = totalAttempts === 0 && !hasAccess;
  const disabledBookIds = new Set(siteSettings.disabledBookIds);

  const demoCards = isFirstTimeUser
    ? (await getCachedBooks())
        .map((book) => ({ ...book, isEnabled: !disabledBookIds.has(book.id) }))
        .filter((book) => !isHiddenFromStorefront(book))
        .filter((book) => {
          const goals = session.user.academicGoals ?? [];
          return goals.length === 0 || goals.some((goal) => matchesAcademicGoal(book, goal as AcademicGoal));
        })
        .flatMap((book) =>
          book.chapters
            .filter((chapter) => chapter.isFreeDemo)
            .map((chapter) => ({
              href: `/books/${book.id}/chapters/${chapter.id}/practice`,
              chapterName: chapter.name,
              bookName: book.name,
              examName: book.subject.exam.name,
              subjectName: book.subject.name,
              chapterQuestionCount: chapter._count.questions,
              bookQuestionCount: getTotalQuestionCount(book),
            }))
        )
        .sort((a, b) => {
          if (a.examName !== b.examName) return a.examName.localeCompare(b.examName);
          if (a.subjectName !== b.subjectName) return a.subjectName.localeCompare(b.subjectName);
          if (a.bookName !== b.bookName) return a.bookName.localeCompare(b.bookName);
          return a.chapterName.localeCompare(b.chapterName);
        })
        .slice(0, 4)
    : [];

  const primaryDemo = demoCards[0] ?? null;

  const primaryAction = getPrimaryAction({
    activeSession,
    hasAccess,
    totalAttempts,
  });

  const quickActions = [
    {
      title: primaryAction.title,
      description: primaryAction.description,
      href: primaryAction.href,
      cta: primaryAction.cta,
      icon: primaryAction.icon,
      accentColor: "#3d6df2",
      highlighted: true,
    },
    {
      title: "My Library",
      description: hasAccess
        ? "Open your purchased books, notes, and approved content."
        : "Your approved books will start showing here as soon as they unlock.",
      href: "/my-library",
      cta: hasAccess ? "Open My Library" : "View Empty Library",
      icon: Library,
      accentColor: "#20b486",
    },
    {
      title: hasAccess ? "Pricing" : "Plans & Bundles",
      description: hasAccess
        ? "Browse more books, demo chapters, notes, and bundles."
        : "Choose the fastest way to unlock the books you actually need.",
      href: hasAccess ? "/pricing" : bundleInfo.type === "FULL_ACCESS" ? "/pricing?offer=FULL_ACCESS" : `/pricing?bundleType=${bundleInfo.type}`,
      cta: hasAccess ? "Open Pricing" : "See Plans",
      icon: BookOpen,
      accentColor: "#f59e0b",
    },
    {
      title: "Mock Tests",
      description: "Start timed full-length papers without digging through the store first.",
      href: "/mock-tests",
      cta: "Open Mock Tests",
      icon: ClipboardList,
      accentColor: "#8b5cf6",
    },
    {
      title: "Saved Questions",
      description: "Review bookmarked questions and return to the chapters that matter.",
      href: "/saved",
      cta: "Open Saved",
      icon: Bookmark,
      accentColor: "#ef4444",
    },
    {
      title: "Analytics",
      description: "See progress, accuracy, and where your performance is slipping.",
      href: "/analytics",
      cta: "View Analytics",
      icon: BarChart3,
      accentColor: "#06b6d4",
    },
    {
      title: "Settings",
      description: "Update goals, profile details, notifications, and password settings.",
      href: "/settings",
      cta: "Open Settings",
      icon: Settings,
      accentColor: "#64748b",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-tertiary">
              Study Center
            </p>
            <h1 className="mt-3 text-3xl font-black text-text-primary">
              Good to see you, {firstName}
            </h1>
            <p className="mt-3 text-body text-text-secondary">
              One clean place to continue studying, open your library, buy what you still need, and jump straight into tests.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <StreakCounter
              streak={streakData.currentStreak}
              todayCount={streakData.todayCount}
              dailyGoal={streakData.dailyGoal}
              size="md"
            />
            <span className="text-body-sm text-text-tertiary">{today}</span>
          </div>
        </div>

        {!isFirstTimeUser && (
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Questions Solved", value: totalAttempts.toLocaleString() },
              { label: "Accuracy", value: `${accuracy}%` },
              { label: "Correct", value: correctAttempts.toLocaleString() },
              { label: "Chapters Touched", value: uniqueChapters.toString() },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border-default bg-surface-primary px-4 py-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-text-tertiary">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-black text-text-primary">{item.value}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {!hasAccess && (
        <section className="rounded-2xl border border-accent/20 bg-surface-secondary p-5 md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-h3 text-text-primary">Unlock the books first</h2>
                <p className="mt-2 text-body-sm text-text-secondary">
                  The fastest next step is to open plans, buy the right pack, and stop bouncing through the marketing flow.
                </p>
              </div>
            </div>

            <BundlePurchaseButton
              bundleType={bundleInfo.type}
              isLoggedIn={Boolean(session.user)}
              bankDetails={siteSettings.bankDetails}
              price={bundleInfo.price}
              mode="view"
              label={preferredGoal ? `See ${preferredGoal} Plans` : "See Plans"}
              size="sm"
              className="whitespace-nowrap px-6 font-semibold"
            />
          </div>
        </section>
      )}

      {isFirstTimeUser && (
        <section className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                Start Here
              </p>
              <h2 className="mt-3 text-2xl font-black text-text-primary">
                New user? Start MCQ practice or check plans in one place.
              </h2>
              <p className="mt-3 text-body-sm text-text-secondary">
                This keeps getting started, dashboard, and routing in the same page so you do not bounce through extra screens.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border-default bg-surface-primary p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Play className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-text-primary">
                {primaryDemo ? "Start Demo Chapter Practice" : "Browse Demo Chapters"}
              </h3>
              <p className="mt-2 text-body-sm text-text-secondary">
                {primaryDemo
                  ? `${primaryDemo.examName} · ${primaryDemo.subjectName} · ${primaryDemo.chapterName}`
                  : "No matching demo chapter was found for your current state."}
              </p>
              {primaryDemo && (
                <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-full border border-border-default bg-surface-secondary px-2.5 py-1 text-text-secondary">
                    {primaryDemo.bookName}
                  </span>
                  <span className="rounded-full border border-border-default bg-surface-secondary px-2.5 py-1 text-text-secondary">
                    {primaryDemo.chapterQuestionCount.toLocaleString()} chapter MCQs
                  </span>
                </div>
              )}
              <div className="mt-5">
                <Link href={primaryDemo?.href ?? "/library"}>
                  <Button className="w-full">
                    {primaryDemo ? "Start Demo Chapter Practice" : "Browse Library"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-border-default bg-surface-primary p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-text-primary">
                {preferredGoal ? `View ${preferredGoal} Plans` : "View Plans"}
              </h3>
              <p className="mt-2 text-body-sm text-text-secondary">
                Open pricing when you want the full book, bundle, or complete access path.
              </p>
              <div className="mt-5">
                <BundlePurchaseButton
                  bundleType={bundleInfo.type}
                  isLoggedIn={Boolean(session.user)}
                  bankDetails={siteSettings.bankDetails}
                  price={bundleInfo.price}
                  mode="view"
                  label={preferredGoal ? `View ${preferredGoal} Plans` : "View Plans"}
                  variant="secondary"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {demoCards.length > 1 && (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {demoCards.slice(1).map((card) => (
                <Link
                  key={`${card.bookName}-${card.chapterName}`}
                  href={card.href}
                  className="rounded-2xl border border-border-default bg-surface-primary p-5 transition-colors hover:bg-surface-hover"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
                    {card.examName} · {card.subjectName}
                  </p>
                  <h3 className="mt-2 text-body font-semibold text-text-primary">{card.bookName}</h3>
                  <p className="mt-2 text-body-sm text-text-secondary">
                    Demo chapter: <span className="font-semibold text-text-primary">{card.chapterName}</span>
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-text-secondary">
                    <span className="rounded-full border border-border-default bg-surface-secondary px-2.5 py-1">
                      {card.chapterQuestionCount.toLocaleString()} chapter MCQs
                    </span>
                    <span className="rounded-full border border-border-default bg-surface-secondary px-2.5 py-1">
                      {card.bookQuestionCount.toLocaleString()} book MCQs
                    </span>
                  </div>
                  <p className="mt-5 text-body-sm font-semibold text-accent">Practice Demo Chapter</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {!isFirstTimeUser && (
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-h3 text-text-primary">Where do you want to go?</h2>
            <p className="mt-1 text-body-sm text-text-secondary">
              Use this as your logged-in home instead of going back through the website landing page.
            </p>
          </div>
          <WhatsAppHelpLink
            message="Hi, I need help deciding what to open next on MCQ360."
            label="Need study help?"
            description="Ask on WhatsApp"
            className="w-full sm:w-auto"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => (
            <ActionCard key={action.title} {...action} />
          ))}
        </div>
      </section>
      )}

      {!isFirstTimeUser && (
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <div className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-h3 text-text-primary">Continue from where you stopped</h2>
              <p className="mt-1 text-body-sm text-text-secondary">
                The fastest way back into study should stay obvious.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {activeSession ? (
              <Link
                href={`/books/${activeSession.chapter.bookId}/chapters/${activeSession.chapterId}/practice`}
                className="flex items-center justify-between rounded-xl border border-accent/20 bg-surface-primary px-5 py-5 transition-all hover:border-accent/40"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                    Active practice session
                  </p>
                  <h3 className="mt-2 text-body font-semibold text-text-primary">
                    {activeSession.chapter.book.name}
                  </h3>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    {activeSession.chapter.name.split(" - ")[0]}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <ProgressBar value={activeSession.currentIndex + 1} max={activeSession.totalQuestions} className="w-28 h-1.5" />
                    <span className="text-caption text-text-tertiary">
                      Q {activeSession.currentIndex + 1}/{activeSession.totalQuestions}
                    </span>
                  </div>
                </div>
                <div className="ml-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <ChevronRight className="h-5 w-5" />
                </div>
              </Link>
            ) : recentChapterEntries.length > 0 ? (
              recentChapterEntries.map((attempt) => (
                <Link
                  key={attempt.id}
                  href={`/books/${attempt.question.chapter.bookId}/chapters/${attempt.question.chapterId}/practice`}
                  className="flex items-center justify-between rounded-xl border border-border-default bg-surface-primary px-4 py-4 transition-colors hover:bg-surface-hover"
                >
                  <div className="min-w-0">
                    <p className="text-body-sm font-semibold text-text-primary truncate">
                      {attempt.question.chapter.book.name}
                    </p>
                    <p className="mt-1 text-caption text-text-secondary">
                      {attempt.question.chapter.name.split(" - ")[0]}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-text-tertiary" />
                </Link>
              ))
            ) : (
              <div className="rounded-xl border border-border-default bg-surface-primary px-5 py-5">
                <p className="text-body font-semibold text-text-primary">No study history yet</p>
                <p className="mt-2 text-body-sm text-text-secondary">
                  Start with one chapter or open plans first. After that, this section becomes your quickest return path.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={hasAccess ? "/getting-started" : "/library"}>
                    <Button size="sm">{hasAccess ? "Start First Session" : "Open Library"}</Button>
                  </Link>
                  {!hasAccess && (
                    <Link href={bundleInfo.type === "FULL_ACCESS" ? "/library?offer=FULL_ACCESS" : `/library?bundleType=${bundleInfo.type}`}>
                      <Button variant="secondary" size="sm">See Plans</Button>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
            <h2 className="text-h3 text-text-primary">Today</h2>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-body font-semibold text-text-primary">
                      {streakData.todayCount} / {streakData.dailyGoal} MCQs
                    </p>
                    <p className="text-body-sm text-text-secondary">Daily goal progress</p>
                  </div>
                </div>
                {streakData.goalReached ? (
                  <span className="text-body-sm font-semibold text-success">Reached</span>
                ) : (
                  <span className="text-body-sm font-semibold text-text-secondary">
                    {streakData.dailyGoal - streakData.todayCount} left
                  </span>
                )}
              </div>
              <ProgressBar value={streakData.todayCount} max={streakData.dailyGoal} className="h-2" />
            </div>
          </div>

          <div className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
            <h2 className="text-h3 text-text-primary">Focus Areas</h2>
            <div className="mt-4 space-y-3">
              {weakChapters.length > 0 ? (
                weakChapters.map((chapter) => (
                  <Link
                    key={chapter.chapterId}
                    href={`/books/${chapter.bookId}/chapters/${chapter.chapterId}/practice`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border-default bg-surface-primary px-4 py-3 transition-colors hover:bg-surface-hover"
                  >
                    <div className="min-w-0">
                      <p className="text-body-sm font-semibold text-text-primary truncate">
                        {chapter.name.split(" - ")[0]}
                      </p>
                      <p className="mt-1 text-caption text-text-secondary">{chapter.subject}</p>
                    </div>
                    <span className="shrink-0 text-body-sm font-semibold text-error">
                      {chapter.accuracy}%
                    </span>
                  </Link>
                ))
              ) : (
                <div className="rounded-xl border border-border-default bg-surface-primary px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-success">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-body font-semibold text-text-primary">No weak areas right now</p>
                      <p className="mt-1 text-body-sm text-text-secondary">
                        Keep your rhythm going and this section will flag dips when they appear.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}

function getBundleInfo(
  preferredGoal: "MDCAT" | "ECAT" | "NET" | null | undefined,
  siteSettings: Awaited<ReturnType<typeof getSiteSettings>>
): BundleInfo {
  if (preferredGoal === "MDCAT") {
    return { type: "MDCAT_BUNDLE", price: siteSettings.bundlePrices.MDCAT_BUNDLE };
  }
  if (preferredGoal === "ECAT") {
    return { type: "ECAT_BUNDLE", price: siteSettings.bundlePrices.ECAT_BUNDLE };
  }
  if (preferredGoal === "NET") {
    return { type: "NET_BUNDLE", price: siteSettings.bundlePrices.NET_BUNDLE };
  }
  return { type: "FULL_ACCESS", price: siteSettings.bundlePrices.FULL_ACCESS };
}

function getPrimaryAction({
  activeSession,
  hasAccess,
  totalAttempts,
}: {
  activeSession: {
    chapterId: string;
    chapter: {
      bookId: string;
      name: string;
      book: { name: string };
    };
  } | null;
  hasAccess: boolean;
  totalAttempts: number;
}) {
  if (activeSession) {
    return {
      title: "Continue Practice",
      description: `${activeSession.chapter.book.name} · ${activeSession.chapter.name.split(" - ")[0]}`,
      href: `/books/${activeSession.chapter.bookId}/chapters/${activeSession.chapterId}/practice`,
      cta: "Resume Session",
      icon: Play,
    };
  }

  if (!hasAccess) {
    return {
      title: "Open Plans",
      description: "Start with a bundle or book instead of looping through the public site again.",
      href: "/library",
      cta: "See Plans",
      icon: Sparkles,
    };
  }

  if (totalAttempts === 0) {
    return {
      title: "Start First Session",
      description: "Choose a chapter and begin studying without extra setup.",
      href: "/getting-started",
      cta: "Get Started",
      icon: Play,
    };
  }

  return {
    title: "Continue Studying",
    description: "Jump back into your books and keep your momentum without hunting for the next step.",
    href: "/my-library",
    cta: "Open My Library",
    icon: Play,
  };
}

function ActionCard({
  title,
  description,
  href,
  cta,
  icon: Icon,
  accentColor,
  highlighted = false,
}: {
  title: string;
  description: string;
  href: string;
  cta: string;
  icon: LucideIcon;
  accentColor: string;
  highlighted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group rounded-2xl border bg-surface-secondary p-5 transition-colors hover:bg-surface-hover ${
        highlighted ? "shadow-sm border-border-strong" : "border-border-default"
      }`}
      style={{
        boxShadow: highlighted ? `inset 0 3px 0 ${accentColor}` : undefined,
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-lg text-text-primary"
          style={{ backgroundColor: `${accentColor}1a`, color: accentColor }}
        >
          <Icon className="h-6 w-6" />
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-primary text-text-tertiary transition-colors group-hover:text-text-primary">
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>

      <h3 className="mt-5 text-xl font-bold text-text-primary">{title}</h3>
      <p className="mt-2 text-body-sm text-text-secondary">{description}</p>
      <p className="mt-5 text-body-sm font-semibold" style={{ color: accentColor }}>{cta}</p>
    </Link>
  );
}
