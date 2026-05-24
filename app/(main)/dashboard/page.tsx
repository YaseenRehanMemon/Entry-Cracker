import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { ArrowRight, BarChart3, Bookmark, ChevronRight, Library, Play, Settings, Target } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStreakData } from "@/lib/streaks";
import ProgressBar from "@/components/ui/ProgressBar";
import StreakCounter from "@/components/ui/StreakCounter";

export const metadata: Metadata = { title: "Dashboard | MCQ360" };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const [
    totalAttempts,
    correctAttempts,
    recentAttempts,
    uniqueChaptersResult,
    weakChaptersRaw,
    activeSession,
    streakData,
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
      where: { userId, isComplete: false, lastActiveAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      orderBy: { lastActiveAt: "desc" },
      include: { chapter: { include: { book: true } } },
    }),
    getStreakData(userId),
  ]);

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

  const hasActivity = totalAttempts > 0;
  const showStreak = streakData.currentStreak > 0 || streakData.todayCount > 0;

  return (
    <div className="space-y-6">
      {/* ── Welcome Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-text-primary">
            Good to see you, {firstName}
          </h1>
          <p className="text-body-sm sm:text-body text-text-secondary">
            {today} &middot; {showStreak ? "Keep the momentum going" : "Let&apos;s start studying"}
          </p>
        </div>
        <StreakCounter
          streak={streakData.currentStreak}
          todayCount={streakData.todayCount}
          dailyGoal={streakData.dailyGoal}
          size="md"
        />
      </div>

      {/* ── Continue Section ── */}
      {activeSession ? (
        <Link
          href={`/books/${activeSession.chapter.bookId}/chapters/${activeSession.chapterId}/practice`}
          className="group relative block overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-accent/75 p-4 sm:p-5"
        >
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0 backdrop-blur-sm ring-1 ring-white/10">
                <Play className="h-5 w-5 text-white fill-white ml-0.5" />
              </div>
              <div className="min-w-0">
                <p className="text-overline text-white/70">Continue Learning</p>
                <h3 className="text-body font-bold text-white truncate">
                  {activeSession.chapter.book.name}
                </h3>
                <p className="text-body-sm text-white/60">
                  {activeSession.chapter.name.split(" - ")[0]} &middot; Q {activeSession.currentIndex + 1} of {activeSession.totalQuestions}
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <ProgressBar
                    value={activeSession.currentIndex + 1}
                    max={activeSession.totalQuestions}
                    className="w-28 h-1.5 bg-white/20"
                    barClassName="bg-white"
                  />
                </div>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-white/50 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
          </div>
        </Link>
      ) : hasActivity ? (
        recentChapterEntries.length > 0 ? (
          <div className="rounded-2xl glass-effect border border-border-default/30 p-3 sm:p-4 space-y-3">
            <p className="text-overline text-text-tertiary px-1">Continue Studying</p>
            {recentChapterEntries.map((attempt) => (
              <Link
                key={attempt.id}
                href={`/books/${attempt.question.chapter.bookId}/chapters/${attempt.question.chapterId}/practice`}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-default/20 bg-surface-secondary/50 px-3 sm:px-4 py-3 transition-colors hover:bg-surface-hover"
              >
                <div className="min-w-0">
                  <p className="text-body-sm font-semibold text-text-primary truncate">
                    {attempt.question.chapter.book.name}
                  </p>
                  <p className="mt-0.5 text-caption text-text-secondary">
                    {attempt.question.chapter.name.split(" - ")[0]}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-text-tertiary" />
              </Link>
            ))}
          </div>
        ) : null
      ) : (
        <Link
          href="/library"
          className="group flex items-center gap-3 sm:gap-4 rounded-2xl glass-effect border border-border-default/30 p-4 sm:p-5 hover:border-border-default/60 transition-all"
        >
          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
            <Library className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-body font-semibold text-text-primary">Start your first session</p>
            <p className="text-body-sm text-text-secondary mt-0.5">
              Browse the library and pick a chapter to begin practicing
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-text-tertiary group-hover:text-accent shrink-0" />
        </Link>
      )}

      {/* ── Stats Row ── */}
      {hasActivity && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Questions Solved", value: totalAttempts.toLocaleString() },
            { label: "Accuracy", value: `${accuracy}%` },
            { label: "Correct", value: correctAttempts.toLocaleString() },
            { label: "Chapters Touched", value: uniqueChapters.toString() },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl glass-effect border border-border-default/20 px-3 sm:px-4 py-3 sm:py-4"
            >
              <p className="text-overline text-text-tertiary">{item.label}</p>
              <p className="mt-1.5 text-xl sm:text-2xl font-bold text-text-primary">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Quick Actions ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { title: "Library", description: "Browse books and full-length papers", href: "/library", icon: Library },
          { title: "Analytics", description: "Progress, accuracy, and performance trends", href: "/analytics", icon: BarChart3 },
          { title: "Saved Questions", description: "Bookmarked questions for revision", href: "/saved", icon: Bookmark },
          { title: "Settings", description: "Profile, goals, and preferences", href: "/settings", icon: Settings },
        ].map((action) => (
          <Link
            key={action.title}
            href={action.href}
            className="group rounded-2xl glass-effect border border-border-default/20 p-3 sm:p-4 hover:border-border-default/50 hover:shadow-sm transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                <action.icon className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-text-tertiary group-hover:text-accent mt-2.5 shrink-0 transition-colors" />
            </div>
            <h3 className="mt-4 text-body font-semibold text-text-primary">{action.title}</h3>
            <p className="mt-1 text-body-sm text-text-secondary">{action.description}</p>
          </Link>
        ))}
      </div>

      {/* ── Bottom Grid: Focus Areas + Daily Goal ── */}
      {hasActivity && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl glass-effect border border-border-default/20 p-4 sm:p-5">
            <h2 className="text-h3 text-text-primary">Focus Areas</h2>
            <div className="mt-4 space-y-2">
              {weakChapters.length > 0 ? (
                weakChapters.map((chapter) => (
                  <Link
                    key={chapter.chapterId}
                    href={`/books/${chapter.bookId}/chapters/${chapter.chapterId}/practice`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border-default/20 bg-surface-secondary/50 px-4 py-3 transition-colors hover:bg-surface-hover"
                  >
                    <div className="min-w-0">
                      <p className="text-body-sm font-semibold text-text-primary truncate">
                        {chapter.name.split(" - ")[0]}
                      </p>
                      <p className="mt-0.5 text-caption text-text-secondary">{chapter.subject}</p>
                    </div>
                    <span className="shrink-0 text-body-sm font-semibold text-error">
                      {chapter.accuracy}%
                    </span>
                  </Link>
                ))
              ) : (
                <div className="rounded-xl border border-border-default/20 bg-surface-secondary/50 px-4 py-4">
                  <p className="text-body font-semibold text-text-primary">No weak areas</p>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    Keep studying and this section will flag dips when they appear.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl glass-effect border border-border-default/20 p-4 sm:p-5">
            <h2 className="text-h3 text-text-primary">Daily Goal</h2>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-body font-semibold text-text-primary">
                      {streakData.todayCount} / {streakData.dailyGoal} MCQs
                    </p>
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
        </div>
      )}
    </div>
  );
}
