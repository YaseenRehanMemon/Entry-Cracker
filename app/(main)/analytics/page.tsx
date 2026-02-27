import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import ProgressBar from "@/components/ui/ProgressBar";
import EmptyState from "@/components/ui/EmptyState";
import { BarChart3 } from "lucide-react";
import { SUBJECT_COLORS } from "@/lib/constants";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const [totalAttempts, correctAttempts, attempts] = await Promise.all([
    prisma.userAttempt.count({ where: { userId } }),
    prisma.userAttempt.count({ where: { userId, isCorrect: true } }),
    prisma.userAttempt.findMany({
      where: { userId },
      select: {
        isCorrect: true,
        timeTakenMs: true,
        question: {
          select: {
            difficulty: true,
            chapter: {
              select: {
                id: true,
                name: true,
                book: { select: { subject: { select: { name: true } } } },
              },
            },
          },
        },
      },
    }),
  ]);

  if (totalAttempts === 0) {
    return (
      <div>
        <h1 className="text-h1 text-text-primary mb-6">Analytics</h1>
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
  const avgTime = attempts.reduce((sum: number, a: { timeTakenMs: number | null }) => sum + (a.timeTakenMs || 0), 0) / totalAttempts;
  const avgTimeSec = Math.round(avgTime / 1000);

  // Subject accuracy
  const subjectMap = new Map<string, { correct: number; total: number }>();
  for (const a of attempts) {
    const subj = a.question.chapter.book.subject.name;
    const entry = subjectMap.get(subj) || { correct: 0, total: 0 };
    entry.total++;
    if (a.isCorrect) entry.correct++;
    subjectMap.set(subj, entry);
  }

  const subjectAccuracy = Array.from(subjectMap.entries())
    .map(([name, stats]) => ({
      name,
      accuracy: Math.round((stats.correct / stats.total) * 100),
      total: stats.total,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  // Weak chapters (below 60%)
  const chapterMap = new Map<string, { name: string; subject: string; correct: number; total: number }>();
  for (const a of attempts) {
    const ch = a.question.chapter;
    const entry = chapterMap.get(ch.id) || { name: ch.name, subject: ch.book.subject.name, correct: 0, total: 0 };
    entry.total++;
    if (a.isCorrect) entry.correct++;
    chapterMap.set(ch.id, entry);
  }

  const weakChapters = Array.from(chapterMap.values())
    .filter((ch) => ch.total >= 5)
    .map((ch) => ({ ...ch, accuracy: Math.round((ch.correct / ch.total) * 100) }))
    .filter((ch) => ch.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);

  // Difficulty breakdown
  const diffMap = new Map<string, { correct: number; total: number }>();
  for (const a of attempts) {
    const diff = a.question.difficulty;
    const entry = diffMap.get(diff) || { correct: 0, total: 0 };
    entry.total++;
    if (a.isCorrect) entry.correct++;
    diffMap.set(diff, entry);
  }

  const easyD = diffMap.get("EASY");
  const medD = diffMap.get("MEDIUM");
  const hardD = diffMap.get("HARD");
  const diffTotal = (easyD?.total || 0) + (medD?.total || 0) + (hardD?.total || 0);
  const easyPct = diffTotal > 0 ? Math.round(((easyD?.total || 0) / diffTotal) * 100) : 0;
  const medPct = diffTotal > 0 ? Math.round(((medD?.total || 0) / diffTotal) * 100) : 0;
  const hardPct = diffTotal > 0 ? 100 - easyPct - medPct : 0;

  const weeklyGoalTarget = 200;
  const weeklyPct = Math.min(100, Math.round((totalAttempts / weeklyGoalTarget) * 100));

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Analytics</h1>

      {/* Stat bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "SOLVED", value: totalAttempts.toLocaleString() },
          { label: "ACCURACY", value: `${accuracy}%` },
          { label: "AVG TIME", value: `${avgTimeSec}s` },
          { label: "SUBJECTS", value: subjectMap.size.toString() },
        ].map((s) => (
          <div key={s.label} className="bg-surface-tertiary rounded-md p-3">
            <p className="text-overline text-text-tertiary">{s.label}</p>
            <p className="text-h3 text-text-primary mt-0.5">{s.value}</p>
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
            <div className="space-y-3">
              {subjectAccuracy.map((s) => (
                <div key={s.name} className="flex items-center gap-3">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: SUBJECT_COLORS[s.name] || "var(--color-accent)" }}
                  />
                  <span className="text-body font-medium text-text-primary flex-1">{s.name}</span>
                  <span className="text-body-sm text-text-secondary">{s.accuracy}%</span>
                  <ProgressBar
                    value={s.accuracy}
                    color={s.accuracy >= 70 ? "success" : s.accuracy >= 50 ? "warning" : "error"}
                    className="w-32"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Difficulty Breakdown — stacked bar */}
          <div>
            <h2 className="text-h3 text-text-primary mb-3">Difficulty Breakdown</h2>
            <div className="flex h-3 rounded-sm overflow-hidden">
              {easyPct > 0 && <div className="bg-success" style={{ width: `${easyPct}%` }} />}
              {medPct > 0 && <div className="bg-warning" style={{ width: `${medPct}%` }} />}
              {hardPct > 0 && <div className="bg-error" style={{ width: `${hardPct}%` }} />}
            </div>
            <div className="flex gap-4 mt-2">
              {[
                { label: "Easy", count: easyD?.total || 0, acc: easyD ? Math.round((easyD.correct / easyD.total) * 100) : 0, color: "text-success" },
                { label: "Medium", count: medD?.total || 0, acc: medD ? Math.round((medD.correct / medD.total) * 100) : 0, color: "text-warning" },
                { label: "Hard", count: hardD?.total || 0, acc: hardD ? Math.round((hardD.correct / hardD.total) * 100) : 0, color: "text-error" },
              ].map((d) => (
                <span key={d.label} className="text-caption text-text-secondary">
                  <span className={`font-medium ${d.color}`}>{d.label}</span> {d.count} Qs · {d.acc}%
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Weekly Goal */}
          <div className="bg-surface-tertiary rounded-md p-4">
            <p className="text-overline text-text-tertiary">THIS WEEK</p>
            <p className="text-h2 text-text-primary mt-1">{totalAttempts} / {weeklyGoalTarget}</p>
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
