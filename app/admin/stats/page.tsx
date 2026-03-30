export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import ProgressBar from "@/components/ui/ProgressBar";

export default async function AdminStatsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");
  const [users, questions, attempts, correct, guestSessions, guestAttempts, topUsers] = await Promise.all([
    prisma.user.count(),
    prisma.question.count(),
    prisma.userAttempt.count(),
    prisma.userAttempt.count({ where: { isCorrect: true } }),
    prisma.guestPracticeSession.count(),
    prisma.guestPracticeAttempt.count(),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        _count: { select: { attempts: true } },
      },
      orderBy: { attempts: { _count: "desc" } },
      take: 10,
    }),
  ]);

  const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;

  // Difficulty breakdown
  const [easy, medium, hard] = await Promise.all([
    prisma.userAttempt.count({ where: { question: { difficulty: "EASY" }, isCorrect: true } }),
    prisma.userAttempt.count({ where: { question: { difficulty: "MEDIUM" }, isCorrect: true } }),
    prisma.userAttempt.count({ where: { question: { difficulty: "HARD" }, isCorrect: true } }),
  ]);
  const [easyTotal, mediumTotal, hardTotal] = await Promise.all([
    prisma.userAttempt.count({ where: { question: { difficulty: "EASY" } } }),
    prisma.userAttempt.count({ where: { question: { difficulty: "MEDIUM" } } }),
    prisma.userAttempt.count({ where: { question: { difficulty: "HARD" } } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Platform Stats</h1>

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {[
          { label: "USERS", value: users },
          { label: "QUESTIONS", value: questions.toLocaleString() },
          { label: "ATTEMPTS", value: attempts.toLocaleString() },
          { label: "GUEST SESSIONS", value: guestSessions.toLocaleString() },
          { label: "GUEST ATTEMPTS", value: guestAttempts.toLocaleString() },
          { label: "ACCURACY", value: `${accuracy}%` },
        ].map((s) => (
          <div key={s.label} className="bg-surface-tertiary rounded-md p-3">
            <p className="text-overline text-text-tertiary">{s.label}</p>
            <p className="text-h3 text-text-primary mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Difficulty */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Accuracy by Difficulty</h2>
        <div className="space-y-3">
          {[
            { label: "Easy", correct: easy, total: easyTotal },
            { label: "Medium", correct: medium, total: mediumTotal },
            { label: "Hard", correct: hard, total: hardTotal },
          ].map((d) => {
            const acc = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
            return (
              <div key={d.label}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-body-sm text-text-primary">{d.label}</span>
                  <span className="text-body-sm text-text-secondary">{acc}% ({d.total})</span>
                </div>
                <ProgressBar
                  value={acc}
                  color={acc >= 70 ? "success" : acc >= 50 ? "warning" : "error"}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Most Active Users */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Most Active Users</h2>
        <div className="border border-border-default rounded-md overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">#</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Name</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Email</th>
                <th className="text-right px-4 py-2 text-caption text-text-tertiary font-medium">Attempts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {topUsers.map((u: (typeof topUsers)[number], i: number) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 text-body-sm text-text-tertiary">{i + 1}</td>
                  <td className="px-4 py-2.5 text-body-sm text-text-primary font-medium">{u.name}</td>
                  <td className="px-4 py-2.5 text-body-sm text-text-secondary">{u.email}</td>
                  <td className="px-4 py-2.5 text-body-sm text-text-tertiary text-right">
                    {u._count.attempts}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
