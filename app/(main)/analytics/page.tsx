import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Analytics | EntryCracker" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import ProgressBar from "@/components/ui/ProgressBar";
import EmptyState from "@/components/ui/EmptyState";
import { BarChart3, TrendingUp, Clock, Target, Book } from "lucide-react";
import { SUBJECT_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = (dayOfWeek + 6) % 7;
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const [totalAttempts, correctAttempts, weeklyAttempts, subjectStatsRaw, weakChaptersRaw, diffStatsRaw, avgTimeResult] =
    await Promise.all([
      prisma.userAttempt.count({ where: { userId } }),
      prisma.userAttempt.count({ where: { userId, isCorrect: true } }),
      prisma.userAttempt.count({ where: { userId, createdAt: { gte: startOfWeek } } }),
      prisma.$queryRaw<{ subject: string; correct: bigint; total: bigint }[]>`
        SELECT
          s.name AS subject,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*) AS total
        FROM "UserAttempt" ua
        JOIN "Question" q  ON q.id  = ua."questionId"
        JOIN "Chapter"  ch ON ch.id = q."chapterId"
        JOIN "Book"     b  ON b.id  = ch."bookId"
        JOIN "Subject"  s  ON s.id  = b."subjectId"
        WHERE ua."userId" = ${userId}
        GROUP BY s.name
        ORDER BY (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) DESC
      `,
      prisma.$queryRaw<{ name: string; subject: string; correct: bigint; total: bigint }[]>`
        SELECT
          ch.name,
          s.name AS subject,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*) AS total
        FROM "UserAttempt" ua
        JOIN "Question" q  ON q.id  = ua."questionId"
        JOIN "Chapter"  ch ON ch.id = q."chapterId"
        JOIN "Book"     b  ON b.id  = ch."bookId"
        JOIN "Subject"  s  ON s.id  = b."subjectId"
        WHERE ua."userId" = ${userId}
        GROUP BY ch.name, s.name
        HAVING COUNT(*) >= 5
          AND (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) < 0.60
        ORDER BY (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) ASC
        LIMIT 5
      `,
      prisma.$queryRaw<{ difficulty: string; correct: bigint; total: bigint }[]>`
        SELECT
          q.difficulty,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*) AS total
        FROM "UserAttempt" ua
        JOIN "Question" q ON q.id = ua."questionId"
        WHERE ua."userId" = ${userId}
        GROUP BY q.difficulty
      `,
      prisma.$queryRaw<[{ avg_ms: number | null }]>`
        SELECT AVG("timeTakenMs") AS avg_ms
        FROM "UserAttempt"
        WHERE "userId" = ${userId}
      `,
    ]);

  if (totalAttempts === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-h1 text-text-primary">Analytics</h1>
        <EmptyState
          icon={BarChart3}
          title="No data yet"
          description="Start solving MCQs to see your analytics here."
          action={{ label: "Go to Library", href: "/library" }}
        />
      </div>
    );
  }

  const accuracy = Math.round((correctAttempts / totalAttempts) * 100);
  const avgTimeSec = Math.round((Number(avgTimeResult[0]?.avg_ms) || 0) / 1000);
  
  // Projected score (MDCAT standard 180)
  const projectedScore = Math.round((accuracy / 100) * 180);

  const subjectAccuracy = subjectStatsRaw.map((s) => ({
    name: s.subject,
    accuracy: Math.round((Number(s.correct) / Number(s.total)) * 100),
    total: Number(s.total),
  }));

  const weakChapters = weakChaptersRaw.map((ch) => ({
    name: ch.name,
    subject: ch.subject,
    correct: Number(ch.correct),
    total: Number(ch.total),
    accuracy: Math.round((Number(ch.correct) / Number(ch.total)) * 100),
  }));

  // Difficulty breakdown
  const diffMap = new Map(diffStatsRaw.map((d) => [d.difficulty, { correct: Number(d.correct), total: Number(d.total) }]));
  const easyD = diffMap.get("EASY");
  const medD = diffMap.get("MEDIUM");
  const hardD = diffMap.get("HARD");
  const diffTotal = (easyD?.total || 0) + (medD?.total || 0) + (hardD?.total || 0);
  const easyPct = diffTotal > 0 ? Math.round(((easyD?.total || 0) / diffTotal) * 100) : 0;
  const medPct = diffTotal > 0 ? Math.round(((medD?.total || 0) / diffTotal) * 100) : 0;
  const hardPct = diffTotal > 0 ? 100 - easyPct - medPct : 0;

  const weeklyGoalTarget = 200;
  const weeklyPct = Math.min(100, Math.round((weeklyAttempts / weeklyGoalTarget) * 100));

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Analytics</h1>

      {/* Stat bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="md:col-span-3 lg:col-span-1 bg-surface-secondary text-text-primary rounded-lg p-4 border border-border-default shadow-sm border-l-[4px] border-accent">
           <p className="text-[10px] font-bold tracking-wider text-text-tertiary uppercase">PROJECTED SCORE</p>
           <p className="text-2xl font-black mt-1">{projectedScore}/180</p>
           <p className="text-[10px] text-text-tertiary mt-1 uppercase tracking-wider">Estimated based on accuracy</p>
        </div>
        {[
          { label: "SOLVED", value: totalAttempts.toLocaleString() },
          { label: "ACCURACY", value: `${accuracy}%` },
          { label: "AVG TIME", value: `${avgTimeSec}s` },
          { label: "SUBJECTS", value: subjectStatsRaw.length.toString() },
        ].map((s) => (
          <div key={s.label} className="bg-surface-secondary rounded-lg p-4 border border-border-default shadow-sm">
            <p className="text-[10px] font-bold tracking-wider text-text-tertiary uppercase">{s.label}</p>
            <p className="text-2xl font-black text-text-primary mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left column */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Subject Performance */}
          <div>
            <h2 className="text-h3 text-text-primary mb-3">Subject Performance</h2>
            <div className="space-y-4">
              {subjectAccuracy.map((s) => (
                <div key={s.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-caption">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: SUBJECT_COLORS[s.name] || "var(--color-accent)" }}
                      />
                      <span className="font-semibold text-text-primary uppercase tracking-tight">{s.name}</span>
                    </div>
                    <span className="text-text-secondary font-medium">{s.accuracy}%</span>
                  </div>
                  <ProgressBar
                    value={s.accuracy}
                    color="accent"
                    className="h-1"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Difficulty Breakdown — stacked bar */}
          <div>
            <h2 className="text-h3 text-text-primary mb-3">Difficulty Breakdown</h2>
            <div className="flex h-2 rounded-full overflow-hidden bg-surface-tertiary">
              {easyPct > 0 && <div className="bg-accent/60" style={{ width: `${easyPct}%` }} />}
              {medPct > 0 && <div className="bg-accent/40" style={{ width: `${medPct}%` }} />}
              {hardPct > 0 && <div className="bg-accent/20" style={{ width: `${hardPct}%` }} />}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3">
              {[
                { label: "Easy", count: easyD?.total || 0, acc: easyD ? Math.round((easyD.correct / easyD.total) * 100) : 0, color: "bg-accent/60" },
                { label: "Medium", count: medD?.total || 0, acc: medD ? Math.round((medD.correct / medD.total) * 100) : 0, color: "bg-accent/40" },
                { label: "Hard", count: hardD?.total || 0, acc: hardD ? Math.round((hardD.correct / hardD.total) * 100) : 0, color: "bg-accent/20" },
              ].map((d) => (
                <div key={d.label} className="flex items-center gap-2">
                  <span className={cn("w-2 h-2 rounded-full", d.color)} />
                  <span className="text-caption text-text-secondary">
                    <span className="font-bold text-text-primary">{d.label}</span> {d.count} Qs · {d.acc}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Weekly Goal */}
          <div className="bg-surface-tertiary rounded-md p-4">
            <p className="text-overline text-text-tertiary">THIS WEEK</p>
            <p className="text-h2 text-text-primary mt-1">{weeklyAttempts} / {weeklyGoalTarget}</p>
            <p className="text-body-sm text-text-secondary">questions solved</p>
            <ProgressBar value={weeklyPct} className="mt-3" />
          </div>

          {/* Weak chapters */}
          {weakChapters.length > 0 && (
            <div>
              <h2 className="text-h3 text-text-primary mb-3">Weak Chapters</h2>
              <div className="space-y-3">
                {weakChapters.map((ch) => (
                  <div key={ch.name} className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-body-sm font-medium text-text-primary">{ch.name}</p>
                      <p className="text-caption text-text-tertiary">{ch.subject}</p>
                    </div>
                    <span className="text-body-sm text-error font-medium shrink-0">{ch.accuracy}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
