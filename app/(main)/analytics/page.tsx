import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import EmptyState from "@/components/ui/EmptyState";
import { BarChart3, BookOpen, Target, Clock, Zap } from "lucide-react";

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

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Analytics</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: BookOpen, value: totalAttempts.toLocaleString(), label: "Solved" },
          { icon: Target, value: `${accuracy}%`, label: "Accuracy" },
          { icon: Clock, value: `${avgTimeSec}s`, label: "Avg Time" },
          { icon: Zap, value: subjectMap.size.toString(), label: "Subjects" },
        ].map((s) => (
          <Card key={s.label} compact>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[8px] bg-accent-subtle flex items-center justify-center shrink-0">
                <s.icon className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="text-h2 text-text-primary leading-none">{s.value}</p>
                <p className="text-caption text-text-tertiary mt-0.5">{s.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Subject accuracy */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Accuracy by Subject</h2>
        <Card>
          <div className="space-y-4">
            {subjectAccuracy.map((s) => (
              <div key={s.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-body font-medium text-text-primary">{s.name}</span>
                  <span className="text-body-sm text-text-secondary">{s.accuracy}%</span>
                </div>
                <ProgressBar
                  value={s.accuracy}
                  color={s.accuracy >= 70 ? "success" : s.accuracy >= 50 ? "warning" : "error"}
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Weak chapters */}
      {weakChapters.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-3">Weak Chapters (Below 60%)</h2>
          <Card>
            <div className="space-y-2.5">
              {weakChapters.map((ch) => (
                <div key={ch.name} className="flex items-center justify-between">
                  <div>
                    <span className="text-body text-text-primary">{ch.name}</span>
                    <span className="text-body-sm text-text-tertiary ml-2">{ch.subject}</span>
                  </div>
                  <span className="text-body-sm text-error font-medium">{ch.accuracy}%</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Difficulty breakdown */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Difficulty Breakdown</h2>
        <div className="grid grid-cols-3 gap-3">
          {(["EASY", "MEDIUM", "HARD"] as const).map((diff) => {
            const d = diffMap.get(diff);
            const acc = d && d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
            return (
              <Card key={diff} compact className="text-center">
                <p className="text-h2 text-text-primary">{acc}%</p>
                <p className="text-caption text-text-tertiary">{diff}</p>
                <p className="text-overline text-text-tertiary mt-1">{d?.total || 0} Qs</p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
