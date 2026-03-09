import { getServerSession } from "next-auth";
import { authOptions, MAX_ACTIVE_SESSIONS, SESSION_STALE_MS } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Badge from "@/components/ui/Badge";
import Link from "next/link";
import { ArrowLeft, Book, ShoppingCart, Activity, CheckCircle2, XCircle, Smartphone } from "lucide-react";
import UserSessionList from "@/components/admin/UserSessionList";

export default async function UserProgressPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") redirect("/dashboard");

  const { userId } = await params;
  const activeCutoff = new Date(Date.now() - SESSION_STALE_MS);

  const [user, purchases, access, stats, activeSessions] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
    }),
    prisma.purchase.findMany({
      where: { userId },
      include: { book: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.userBookAccess.findMany({
      where: { userId },
      include: { book: { select: { name: true } } },
    }),
    prisma.$queryRaw<
      { bookId: string; bookName: string; attempted: bigint; correct: bigint }[]
    >`
      SELECT
        ch."bookId",
        b.name AS "bookName",
        COUNT(DISTINCT ua."questionId") AS attempted,
        COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct
      FROM "UserAttempt" ua
      JOIN "Question" q ON q.id = ua."questionId"
      JOIN "Chapter" ch ON ch.id = q."chapterId"
      JOIN "Book" b ON b.id = ch."bookId"
      WHERE ua."userId" = ${userId}
      GROUP BY ch."bookId", b.name
    `,
    prisma.userSession.findMany({
      where: { userId, lastActiveAt: { gte: activeCutoff } },
      orderBy: [{ lastActiveAt: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  if (!user) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/users" className="p-2 rounded-lg hover:bg-surface-secondary text-text-tertiary hover:text-text-primary transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-h1 text-text-primary">{user.name}'s Progress</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Details */}
        <div className="bg-surface-secondary border border-border-default rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-5 w-5 text-accent" />
            <h2 className="text-h3 text-text-primary font-bold">User Info</h2>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-caption text-text-tertiary">Email</p>
              <p className="text-body-sm text-text-primary font-medium">{user.email}</p>
            </div>
            <div>
              <p className="text-caption text-text-tertiary">Joined</p>
              <p className="text-body-sm text-text-primary font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <Badge variant={user.role === "ADMIN" ? "accent" : "neutral"}>{user.role}</Badge>
              <Badge variant={user.isActive ? "success" : "error"}>{user.isActive ? "Active" : "Banned"}</Badge>
            </div>
          </div>
        </div>

        {/* Learning Stats */}
        <div className="md:col-span-2 bg-surface-secondary border border-border-default rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-5 w-5 text-success" />
            <h2 className="text-h3 text-text-primary font-bold">Learning Performance</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.length > 0 ? (
              stats.map((s: any) => {
                const attempted = Number(s.attempted);
                const correct = Number(s.correct);
                const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
                return (
                  <div key={s.bookId} className="bg-surface-tertiary rounded-lg p-3 border border-border-default">
                    <p className="text-caption text-text-secondary font-bold truncate mb-1">{s.bookName}</p>
                    <div className="flex items-baseline gap-1.5">
                      <p className="text-h2 font-black text-text-primary">{accuracy}%</p>
                      <p className="text-caption text-text-tertiary">accuracy</p>
                    </div>
                    <p className="text-caption text-text-tertiary mt-1">{attempted} MCQs attempted</p>
                  </div>
                );
              })
            ) : (
              <p className="text-body-sm text-text-tertiary py-4">No MCQ attempts yet.</p>
            )}
          </div>
        </div>

        {/* Purchase History */}
        <div className="bg-surface-secondary border border-border-default rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="h-5 w-5 text-warning" />
            <h2 className="text-h3 text-text-primary font-bold">Purchases</h2>
          </div>
          <div className="space-y-3">
            {purchases.length > 0 ? (
              purchases.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-border-default last:border-0">
                  <div className="min-w-0">
                    <p className="text-body-sm font-semibold text-text-primary truncate">
                      {p.book?.name || p.bundleType || "Unknown"}
                    </p>
                    <p className="text-[10px] text-text-tertiary">{new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Badge variant={p.status === "APPROVED" ? "success" : p.status === "PENDING" ? "warning" : "error"}>
                    {p.status}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-body-sm text-text-tertiary">No purchase history found.</p>
            )}
          </div>
        </div>

        {/* Book Access */}
        <div className="bg-surface-secondary border border-border-default rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Book className="h-5 w-5 text-accent" />
            <h2 className="text-h3 text-text-primary font-bold">Manual Access</h2>
          </div>
          <div className="space-y-3">
            {access.length > 0 ? (
              access.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between py-2 border-b border-border-default last:border-0">
                  <p className="text-body-sm font-medium text-text-primary">{a.book.name}</p>
                  <p className="text-[10px] text-text-tertiary">Since {new Date(a.grantedAt).toLocaleDateString()}</p>
                </div>
              ))
            ) : (
              <p className="text-body-sm text-text-tertiary">No manual book access granted.</p>
            )}
          </div>
        </div>

        {/* Active Sessions (Device Tracking) */}
        <div className="md:col-span-3 bg-surface-secondary border border-border-default rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Smartphone className="h-5 w-5 text-accent" />
            <h2 className="text-h3 text-text-primary font-bold">Logged In Devices ({activeSessions.length}/{MAX_ACTIVE_SESSIONS})</h2>
          </div>
          <UserSessionList sessions={activeSessions.map((s: any) => ({
            id: s.id,
            userAgent: s.userAgent,
            ipAddress: s.ipAddress,
            createdAt: s.createdAt.toISOString(),
            lastActiveAt: s.lastActiveAt.toISOString(),
          }))} />
        </div>
      </div>
    </div>
  );
}
