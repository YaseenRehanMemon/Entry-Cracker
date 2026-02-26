import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Link from "next/link";
import { ClipboardList, ArrowRight, Timer, BookOpen } from "lucide-react";

export default async function MockTestsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  // Get recent test sessions
  const recentTests = await prisma.testSession.findMany({
    where: { userId, status: "COMPLETED" },
    orderBy: { submittedAt: "desc" },
    take: 10,
    include: {
      chapter: { include: { book: true } },
    },
  });

  // Get available books for quick test
  const books = await prisma.book.findMany({
    include: {
      chapters: {
        where: {
          OR: [
            { isFreeDemo: true },
            { book: { userAccess: { some: { userId } } } },
          ],
        },
        select: { id: true, name: true, _count: { select: { questions: true } } },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Mock Tests</h1>

      {/* Quick start */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Quick Start</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Card interactive>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-warning-bg flex items-center justify-center shrink-0">
                <Timer className="h-5 w-5 text-warning" />
              </div>
              <div>
                <h3 className="text-h3 text-text-primary mb-1">Chapter Test</h3>
                <p className="text-body-sm text-text-secondary">
                  20 random questions from a specific chapter. 30 minutes.
                </p>
              </div>
            </div>
          </Card>
          <Card interactive>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-accent-subtle flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h3 className="text-h3 text-text-primary mb-1">Subject Test</h3>
                <p className="text-body-sm text-text-secondary">
                  Full subject test with questions from all chapters.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Results */}
      {recentTests.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-3">Recent Results</h2>
          <div className="bg-surface-secondary border border-border-default rounded-[12px] divide-y divide-border-default overflow-hidden">
            {recentTests.map((t) => (
              <Link
                key={t.id}
                href={`/test/results/${t.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-surface-hover transition-colors"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-caption font-bold ${
                    t.score! >= 70
                      ? "bg-success-bg text-success"
                      : t.score! >= 50
                        ? "bg-warning-bg text-warning"
                        : "bg-error-bg text-error"
                  }`}
                >
                  {t.score}%
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-body font-medium text-text-primary truncate">
                    {t.chapter.book.name}
                  </p>
                  <p className="text-body-sm text-text-tertiary">
                    {t.chapter.name} &middot; {t.totalQuestions} Qs
                  </p>
                </div>
                <span className="text-caption text-text-tertiary shrink-0">
                  {t.submittedAt
                    ? new Date(t.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                    : ""}
                </span>
                <ArrowRight className="h-4 w-4 text-text-tertiary shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {recentTests.length === 0 && (
        <Card className="text-center py-10">
          <ClipboardList className="h-12 w-12 text-text-tertiary mx-auto mb-3" strokeWidth={1.5} />
          <h3 className="text-h3 text-text-primary mb-1">No tests taken yet</h3>
          <p className="text-body text-text-secondary">
            Take a chapter test to see your results here.
          </p>
        </Card>
      )}
    </div>
  );
}
