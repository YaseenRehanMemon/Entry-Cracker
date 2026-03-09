import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Mock Tests | EntryCracker" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Link from "next/link";
import { ClipboardList, ChevronRight, Timer, BookOpen, Sparkles } from "lucide-react";
import { getCachedBooksForMockTests } from "@/lib/cached-queries";
import { getUserAccessibleBookIds } from "@/lib/access";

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

  // Get available books from cache + filter by user access
  const [allBooks, accessibleIds] = await Promise.all([
    getCachedBooksForMockTests(),
    getUserAccessibleBookIds(userId, session.user.role),
  ]);

  const books = allBooks
    .map((b) => ({
      ...b,
      chapters: b.chapters.filter(
        (ch) => ch.isFreeDemo || accessibleIds.has(b.id)
      ),
    }))
    .filter((b) => b.chapters.length > 0);

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Mock Tests</h1>

      {/* Quick start */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Quick Start</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href="/library">
            <Card interactive>
              <div className="flex items-center gap-3">
                <Timer className="h-5 w-5 text-warning shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-body font-semibold text-text-primary">Chapter Test</h3>
                  <p className="text-caption text-text-secondary">Pick any chapter and start a 20-question timed test</p>
                </div>
                <ChevronRight className="h-4 w-4 text-text-tertiary shrink-0" />
              </div>
            </Card>
          </Link>
          <div className="rounded-lg border border-border-default bg-surface-secondary p-4">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-accent shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-body font-semibold text-text-primary">Subject Test</h3>
                  <Badge variant="accent" size="sm">
                    <Sparkles className="h-3 w-3" />
                    Soon
                  </Badge>
                </div>
                <p className="text-caption text-text-secondary">Full subject-length tests will build on your accessible chapters.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {books.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-3">Start A Chapter Test</h2>
          <div className="border border-border-default rounded-md overflow-hidden divide-y divide-border-default">
            {books.slice(0, 8).flatMap((book) =>
              book.chapters.slice(0, 1).map((chapter) => (
                <Link
                  key={chapter.id}
                  href={`/books/${book.id}/chapters/${chapter.id}/test`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-surface-hover transition-colors duration-150"
                >
                  <Badge variant="neutral">{book.name}</Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-body font-medium text-text-primary truncate">{chapter.name}</p>
                    <p className="text-caption text-text-tertiary">{chapter._count.questions} questions available</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-text-tertiary shrink-0" />
                </Link>
              ))
            )}
          </div>
        </div>
      )}

      {/* Recent Results */}
      {recentTests.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-3">Recent Results</h2>
          <div className="border border-border-default rounded-md overflow-hidden divide-y divide-border-default">
            {recentTests.map((t: (typeof recentTests)[number]) => (
              <Link
                key={t.id}
                href={`/test/results/${t.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-surface-hover transition-colors duration-150"
              >
                <Badge
                  variant={t.score! >= 70 ? "success" : t.score! >= 50 ? "warning" : "error"}
                >
                  {t.score}%
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-body font-medium text-text-primary truncate">
                    {t.chapter.book.name}
                  </p>
                  <p className="text-caption text-text-tertiary">
                    {t.chapter.name} · {t.totalQuestions} Qs
                  </p>
                </div>
                <span className="text-caption text-text-tertiary shrink-0">
                  {t.submittedAt
                    ? new Date(t.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                    : ""}
                </span>
                <ChevronRight className="h-4 w-4 text-text-tertiary shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {recentTests.length === 0 && (
        <div className="text-center py-10">
          <div className="w-16 h-16 rounded-md bg-surface-tertiary flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="h-8 w-8 text-text-tertiary" strokeWidth={1.5} />
          </div>
          <h3 className="text-h2 text-text-primary mb-1.5">No tests taken yet</h3>
          <p className="text-body text-text-secondary">
            Take a chapter test to see your results here.
          </p>
        </div>
      )}
    </div>
  );
}
