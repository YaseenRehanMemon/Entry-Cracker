export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Link from "next/link";
import { Users, BookOpen, FileText, TrendingUp } from "lucide-react";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");
  const [users, questions, attempts, correct, recentUsers] = await Promise.all([
    prisma.user.count(),
    prisma.question.count(),
    prisma.userAttempt.count(),
    prisma.userAttempt.count({ where: { isCorrect: true } }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
  ]);

  const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;

  const stats = [
    { label: "Users", value: users, icon: Users },
    { label: "Questions", value: questions.toLocaleString(), icon: FileText },
    { label: "Attempts", value: attempts.toLocaleString(), icon: TrendingUp },
    { label: "Accuracy", value: `${accuracy}%`, icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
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

      {/* Recent Registrations */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Recent Registrations</h2>
        <div className="bg-surface-secondary border border-border-default rounded-[12px] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Name</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Email</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Role</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {recentUsers.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 text-body text-text-primary">{u.name}</td>
                  <td className="px-4 py-2.5 text-body text-text-secondary">{u.email}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`text-caption font-semibold ${u.role === "ADMIN" ? "text-accent" : "text-text-tertiary"}`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-body-sm text-text-tertiary">
                    {new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Link
          href="/admin/users"
          className="h-10 px-5 inline-flex items-center text-sm font-medium text-accent border border-accent rounded-[10px] hover:bg-accent-subtle transition-colors"
        >
          Manage Users
        </Link>
        <Link
          href="/admin/books"
          className="h-10 px-5 inline-flex items-center text-sm font-medium text-accent border border-accent rounded-[10px] hover:bg-accent-subtle transition-colors"
        >
          Book Access
        </Link>
        <Link
          href="/admin/stats"
          className="h-10 px-5 inline-flex items-center text-sm font-medium text-accent border border-accent rounded-[10px] hover:bg-accent-subtle transition-colors"
        >
          View Stats
        </Link>
      </div>
    </div>
  );
}
