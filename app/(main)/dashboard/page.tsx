import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Dashboard | EntryCracker" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import ProgressBar from "@/components/ui/ProgressBar";
import Button from "@/components/ui/Button";
import StreakCounter from "@/components/ui/StreakCounter";
import { getStreakData } from "@/lib/streaks";
import { ArrowRight, BookOpen, ChevronRight, CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const [totalAttempts, correctAttempts, recentAttempts, uniqueChaptersResult, weakChaptersRaw, activeSession, streakData, userPurchases] =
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
      prisma.purchase.count({ where: { userId, status: "APPROVED" } }),
    ]);

  const hasAccess = userPurchases > 0;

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
        <div className="p-4 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold">Unlock Full Prep Power</p>
              <p className="text-sm text-indigo-100">You&apos;re currently on the free plan. Upgrade to unlock all 8,000+ MCQs and AI explanations.</p>
            </div>
          </div>
          <Link href="/pricing">
            <Button className="bg-white text-indigo-600 hover:bg-indigo-50 border-none font-bold whitespace-nowrap">
              Upgrade Now
            </Button>
          </Link>
        </div>
      )}

      {/* Stat bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "QUESTIONS SOLVED", value: totalAttempts.toLocaleString(), color: "from-indigo-500/10 to-indigo-500/5", border: "border-indigo-500/30", text: "text-indigo-400" },
          { label: "ACCURACY", value: `${accuracy}%`, color: "from-emerald-500/10 to-emerald-500/5", border: "border-emerald-500/30", text: "text-emerald-400" },
          { label: "CORRECT", value: correctAttempts.toLocaleString(), color: "from-teal-500/10 to-teal-500/5", border: "border-teal-500/30", text: "text-teal-400" },
          { label: "CHAPTERS", value: uniqueChapters.toString(), color: "from-amber-500/10 to-amber-500/5", border: "border-amber-500/30", text: "text-amber-400" },
        ].map((s) => (
          <div key={s.label} className={cn(
            "relative group bg-gradient-to-br border rounded-2xl p-5 shadow-lg shadow-black/20 overflow-hidden",
            s.color,
            s.border
          )}>
            <div className="absolute -right-4 -top-4 w-12 h-12 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 text-slate-400">{s.label}</p>
            <p className={cn("text-3xl font-black mt-1 tracking-tighter", s.text)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left column */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {activeSession && (
            <div>
              <h2 className="text-h3 text-text-primary mb-3">Continue where you left off</h2>
              <Link
                href={`/books/${activeSession.chapter.bookId}/chapters/${activeSession.chapterId}/practice`}
                className="flex items-center justify-between px-4 py-4 rounded-lg bg-accent-subtle border border-accent/20 hover:border-accent/40 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-body font-semibold text-text-primary truncate">
                    {activeSession.chapter.book.name}
                  </p>
                  <p className="text-body-sm text-text-secondary mt-0.5">
                    {activeSession.chapter.name.split(" - ")[0]}
                  </p>
                  <p className="text-caption text-text-tertiary mt-1">
                    Question {activeSession.currentIndex + 1} of {activeSession.totalQuestions}
                    {" · "}
                    {activeSession.correctCount} correct
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className="text-caption font-medium text-accent">Resume</span>
                  <ChevronRight className="h-4 w-4 text-accent" />
                </div>
              </Link>
            </div>
          )}

          {recentAttempts.length > 0 && (
            <div>
              <h2 className="text-h3 text-text-primary mb-3">Continue Learning</h2>
              <div className="space-y-1.5">
                {recentAttempts.slice(0, 3).map((a) => (
                  <Link
                    key={a.id}
                    href={`/books/${a.question.chapter.bookId}/chapters/${a.question.chapterId}/practice`}
                    className="flex items-center justify-between px-4 py-3 rounded-md bg-surface-secondary border border-border-default hover:bg-surface-hover hover:border-border-strong transition-colors duration-150"
                  >
                    <div className="min-w-0">
                      <p className="text-body font-medium text-text-primary truncate">
                        {a.question.chapter.book.name}
                      </p>
                      <p className="text-body-sm text-text-secondary">
                        {a.question.chapter.name.split(" - ")[0]} · Practice
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-text-tertiary shrink-0 ml-3" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Recent Activity */}
          {recentAttempts.length > 0 && (
            <div>
              <h2 className="text-h3 text-text-primary mb-3">Recent Activity</h2>
              <div className="border border-border-default rounded-md overflow-hidden divide-y divide-border-default">
                {recentAttempts.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 px-4 py-2.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${a.isCorrect ? "bg-success" : "bg-error"}`} />
                    <p className="text-body-sm text-text-primary truncate flex-1 font-medium">
                      {a.question.chapter.book.name} · {a.question.chapter.name.split(" - ")[0]}
                    </p>
                    <span className={`text-caption font-medium ${a.isCorrect ? "text-success" : "text-error"}`}>
                      {a.isCorrect ? "Correct" : "Wrong"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="col-span-12 lg:col-span-4">
          {weakChapters.length > 0 && (
            <div>
              <h2 className="text-h3 text-text-primary mb-3">Weak Areas</h2>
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

          {weakChapters.length === 0 && totalAttempts > 0 && (
            <div>
              <h2 className="text-h3 text-text-primary mb-3">Performance</h2>
              <div className="text-center py-6">
                <CheckCircle2 className="h-8 w-8 text-success mx-auto mb-2" />
                <p className="text-body font-medium text-text-primary">Great job!</p>
                <p className="text-body-sm text-text-secondary mt-0.5">No weak areas detected.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {totalAttempts === 0 && (
        <div className="text-center py-10">
          <div className="w-16 h-16 rounded-md bg-surface-tertiary flex items-center justify-center mx-auto mb-4">
            <BookOpen className="h-8 w-8 text-text-tertiary" strokeWidth={1.5} />
          </div>
          <h3 className="text-h2 text-text-primary mb-1.5">Welcome to EntryCracker</h3>
          <p className="text-body text-text-secondary mb-5">
            Start by picking a book from the Library.
          </p>
          <Link href="/library">
            <Button>
              Go to Library <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
