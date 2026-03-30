export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Admin | MCQ360" };
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");
  const [users, questions, attempts, correct, guestAttempts, guestSessions, recentUsers, pendingPurchases, activeSessions] = await Promise.all([
    prisma.user.count(),
    prisma.question.count(),
    prisma.userAttempt.count(),
    prisma.userAttempt.count({ where: { isCorrect: true } }),
    prisma.guestPracticeAttempt.count(),
    prisma.guestPracticeSession.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.purchase.count({ where: { status: "PENDING" } }),
    prisma.userSession.count(),
  ]);

  const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-8 gap-3">
        {[
          { label: "USERS", value: users },
          { label: "ACTIVE SESSIONS", value: activeSessions },
          { label: "QUESTIONS", value: questions.toLocaleString() },
          { label: "ATTEMPTS", value: attempts.toLocaleString() },
          { label: "GUEST SESSIONS", value: guestSessions.toLocaleString() },
          { label: "GUEST ATTEMPTS", value: guestAttempts.toLocaleString() },
          { label: "ACCURACY", value: `${accuracy}%` },
          { label: "PENDING PURCHASES", value: pendingPurchases, highlight: pendingPurchases > 0 },
        ].map((s) => (
          <div key={s.label} className={`bg-surface-tertiary rounded-md p-3 ${"highlight" in s && s.highlight ? "border-l-[3px] border-warning" : ""}`}>
            <p className="text-overline text-text-tertiary">{s.label}</p>
            <p className="text-h3 text-text-primary mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Registrations */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Recent Registrations</h2>
        <div className="border border-border-default rounded-md overflow-hidden">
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
              {recentUsers.map((u: (typeof recentUsers)[number]) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 text-body-sm text-text-primary font-medium">{u.name}</td>
                  <td className="px-4 py-2.5 text-body-sm text-text-secondary">{u.email}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`text-caption font-medium ${u.role === "ADMIN" ? "text-accent" : "text-text-tertiary"}`}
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

      <div className="flex gap-2 flex-wrap">
        <Link href="/admin/users">
          <Button variant="secondary" size="sm">Manage Users</Button>
        </Link>
        <Link href="/admin/purchases">
          <Button variant={pendingPurchases > 0 ? "primary" : "secondary"} size="sm">
            Review Purchases {pendingPurchases > 0 && `(${pendingPurchases})`}
          </Button>
        </Link>
        <Link href="/admin/books">
          <Button variant="secondary" size="sm">Book Access</Button>
        </Link>
        <Link href="/admin/stats">
          <Button variant="secondary" size="sm">View Stats</Button>
        </Link>
      </div>
    </div>
  );
}
