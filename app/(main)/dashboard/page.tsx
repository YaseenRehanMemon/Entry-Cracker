import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Dashboard | MCQ360" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import ProgressBar from "@/components/ui/ProgressBar";
import Button from "@/components/ui/Button";
import StreakCounter from "@/components/ui/StreakCounter";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";
import BundlePurchaseButton from "@/components/purchase/BundlePurchaseButton";
import { getStreakData } from "@/lib/streaks";
import { BookOpen, ChevronRight, CheckCircle2, ClipboardList, Sparkles } from "lucide-react";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getSiteSettings } from "@/lib/settings";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const preferredGoal = session.user.academicGoals?.[0] ?? null;
  const siteSettings = await getSiteSettings();

  const getBundleInfo = () => {
    if (preferredGoal === "MDCAT") {
      return { type: "MDCAT_BUNDLE" as const, price: siteSettings.bundlePrices.MDCAT_BUNDLE };
    }
    if (preferredGoal === "ECAT") {
      return { type: "ECAT_BUNDLE" as const, price: siteSettings.bundlePrices.ECAT_BUNDLE };
    }
    if (preferredGoal === "NET") {
      return { type: "NET_BUNDLE" as const, price: siteSettings.bundlePrices.NET_BUNDLE };
    }
    return { type: "FULL_ACCESS" as const, price: siteSettings.bundlePrices.FULL_ACCESS };
  };

  const bundleInfo = getBundleInfo();

  const [
    totalAttempts,
    correctAttempts,
    recentAttempts,
    uniqueChaptersResult,
    weakChaptersRaw,
    activeSession,
    streakData,
    accessibleBookIds,
  ] =
    await Promise.all([
      prisma.userAttempt.count({ where: { userId } }),
      prisma.userAttempt.count({ where: { userId, isCorrect: true } }),
      prisma.userAttempt.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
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
        { chapterId: string; name: string; subject: string; correct: bigint; total: bigint }[]
      >`
        SELECT
          q."chapterId",
          ch.name,
          s.name AS subject,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true)  AS correct,
          COUNT(*)                                         AS total
        FROM "UserAttempt" ua
        JOIN "Question"    q  ON q.id        = ua."questionId"
        JOIN "Chapter"     ch ON ch.id       = q."chapterId"
        JOIN "Book"        b  ON b.id        = ch."bookId"
        JOIN "Subject"     s  ON s.id        = b."subjectId"
        WHERE ua."userId" = ${userId}
        GROUP BY q."chapterId", ch.name, s.name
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

  if (totalAttempts === 0) redirect("/getting-started");

  const hasAccess = accessibleBookIds.size > 0;

  const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
  const uniqueChapters = Number(uniqueChaptersResult[0]?.count ?? 0);

  const weakChapters = weakChaptersRaw.map((ch) => ({
    name: ch.name,
    subject: ch.subject,
    correct: Number(ch.correct),
    total: Number(ch.total),
    accuracy: Math.round((Number(ch.correct) / Number(ch.total)) * 100),
  }));

  const firstName = session.user.name?.split(" ")[0] || "Student";
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  const recentChapterEntries = recentAttempts
    .filter((attempt) => attempt.question?.chapter?.book)
    .reduce<typeof recentAttempts>((items, attempt) => {
      const alreadyIncluded = items.some(
        (item) => item.question.chapterId === attempt.question.chapterId
      );
      if (alreadyIncluded) return items;
      if (activeSession && attempt.question.chapterId === activeSession.chapterId) return items;
      items.push(attempt);
      return items;
    }, [])
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-h1 text-text-primary">Good to see you, {firstName}</h1>
          <p className="text-body text-text-secondary mt-1">
            You&apos;ve solved {totalAttempts} questions so far.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <StreakCounter
            streak={streakData.currentStreak}
            todayCount={streakData.todayCount}
            dailyGoal={streakData.dailyGoal}
            size="md"
          />
          <span className="text-body-sm text-text-tertiary hidden sm:block">{today}</span>
        </div>
      </div>

      {/* Upgrade Banner */}
      {!hasAccess && (
        <div className="p-5 rounded-xl bg-surface-secondary border border-accent/20 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <Sparkles className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="font-bold text-text-primary">Unlock Full Prep Power</p>
              <p className="text-sm text-text-secondary">You&apos;re currently on the free plan. Upgrade to unlock all 16,000+ MCQs and AI explanations.</p>
            </div>
          </div>
          <BundlePurchaseButton
            bundleType={bundleInfo.type}
            isLoggedIn={Boolean(session?.user)}
            bankDetails={siteSettings.bankDetails}
            price={bundleInfo.price}
            mode={preferredGoal ? "view" : "purchase"}
            label={preferredGoal ? `See ${preferredGoal} Plans` : "Upgrade Now"}
            size="sm"
            className="font-bold whitespace-nowrap px-6"
          />
        </div>
      )}

      {/* Stat bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "QUESTIONS SOLVED", value: totalAttempts.toLocaleString() },
          { label: "ACCURACY", value: `${accuracy}%` },
          { label: "CORRECT", value: correctAttempts.toLocaleString() },
          { label: "CHAPTERS", value: uniqueChapters.toString() },
        ].map((s) => (
          <div key={s.label} className="bg-surface-secondary rounded-lg p-4 border border-border-default border-l-[4px] border-accent shadow-sm">
            <p className="text-[10px] font-bold tracking-wider text-text-tertiary uppercase">{s.label}</p>
            <p className="text-2xl font-black text-text-primary mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <>
          <div className="flex items-center justify-between pt-2">
            <h2 className="text-h3 text-text-primary">Your Progress</h2>
            <div className="flex items-center gap-2">
              <Link href="/mock-tests">
                <Button variant="secondary" size="sm" className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4" />
                  Mock Tests
                </Button>
              </Link>
              <Link href="/library">
                <Button variant="secondary" size="sm" className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Browse Library
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-8 space-y-6">
              {activeSession && (
                <div>
                  <h2 className="text-body-sm font-bold text-text-tertiary uppercase tracking-wider mb-3">Continue where you left off</h2>
                  <Link
                    href={`/books/${activeSession.chapter.bookId}/chapters/${activeSession.chapterId}/practice`}
                    className="flex items-center justify-between px-5 py-5 rounded-xl bg-surface-secondary border border-border-default hover:border-accent/40 transition-all shadow-sm group"
                  >
                    <div className="min-w-0">
                      <p className="text-body font-bold text-text-primary truncate">
                        {activeSession.chapter.book.name}
                      </p>
                      <p className="text-body-sm text-text-secondary mt-0.5 font-medium">
                        {activeSession.chapter.name.split(" - ")[0]}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <ProgressBar value={activeSession.currentIndex + 1} max={activeSession.totalQuestions} className="w-24 h-1.5" />
                        <p className="text-caption text-text-tertiary">
                          Question {activeSession.currentIndex + 1} of {activeSession.totalQuestions}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-3 bg-accent/10 p-2 rounded-full group-hover:bg-accent group-hover:text-white transition-colors">
                      <ChevronRight className="h-5 w-5 text-accent group-hover:text-white" />
                    </div>
                  </Link>
                </div>
              )}

              {recentChapterEntries.length > 0 && (
                <div>
                  <h2 className="text-body-sm font-bold text-text-tertiary uppercase tracking-wider mb-3">Continue Learning</h2>
                  <div className="space-y-2">
                    {recentChapterEntries.map((a) => (
                      <Link
                        key={a.id}
                        href={`/books/${a.question.chapter.bookId}/chapters/${a.question.chapterId}/practice`}
                        className="flex items-center justify-between px-4 py-3.5 rounded-lg bg-surface-secondary border border-border-default hover:bg-surface-hover transition-all shadow-sm"
                      >
                        <div className="min-w-0">
                          <p className="text-body-sm font-bold text-text-primary truncate">
                            {a.question.chapter.book.name}
                          </p>
                          <p className="text-caption text-text-secondary">
                            {a.question.chapter.name.split(" - ")[0]}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface-tertiary text-text-tertiary border border-border-default uppercase">Practice</span>
                          <ChevronRight className="h-4 w-4 text-text-tertiary" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="col-span-12 lg:col-span-4">
              <WhatsAppHelpLink
                message="Hi, I need help deciding what to practice next on MCQ360."
                label="Need study help?"
                description="Ask on WhatsApp"
                className="mb-4 w-full justify-start"
              />
              {weakChapters.length > 0 && (
                <div>
                  <h2 className="text-body-sm font-bold text-text-tertiary uppercase tracking-wider mb-3">Weak Areas</h2>
                  <div className="space-y-3">
                    {weakChapters.map((ch) => (
                      <div key={ch.name} className="flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-body-sm font-medium text-text-primary">{ch.name.split(" - ")[0]}</p>
                          <p className="text-caption text-text-tertiary">{ch.subject}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <ProgressBar value={ch.accuracy} color="error" className="w-16" />
                          <span className="text-caption text-error font-medium w-8 text-right">{ch.accuracy}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {weakChapters.length === 0 && (
                <div>
                  <h2 className="text-body-sm font-bold text-text-tertiary uppercase tracking-wider mb-3">Performance</h2>
                  <div className="text-center py-6">
                    <CheckCircle2 className="h-8 w-8 text-success mx-auto mb-2" />
                    <p className="text-body font-medium text-text-primary">Great job!</p>
                    <p className="text-body-sm text-text-secondary mt-0.5">No weak areas detected.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
      </>
    </div>
  );
}
