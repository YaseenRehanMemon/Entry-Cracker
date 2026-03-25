import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Library | MCQ360" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SUBJECT_COLORS } from "@/lib/constants";
import LibraryGrid from "@/components/library/LibraryGrid";
import LibraryClient from "@/components/library/LibraryClient";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getCachedBooks } from "@/lib/cached-queries";
import { Play, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";

export default async function LibraryPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const role = session?.user?.role || "USER";
  const isAdmin = role === "ADMIN";

  const [books, accessibleIds, lastSession, comingSoonBooks] = await Promise.all([
    getCachedBooks(),
    userId ? getUserAccessibleBookIds(userId, role) : Promise.resolve(new Set<string>()),
    userId 
      ? prisma.practiceSession.findFirst({
          where: { userId, isComplete: false },
          orderBy: { lastActiveAt: "desc" },
          include: { chapter: { include: { book: true } } }
        })
      : Promise.resolve(null),
    prisma.book.findMany({
      where: { isComingSoon: true },
      include: {
        subject: {
          include: { exam: true },
        },
      },
      orderBy: { name: "asc" },
    }).catch(() => []),
  ]);

  // Get per-book attempt stats in a single query (only if logged in)
  let bookStatsMap = new Map<string, { attempted: number; accuracy: number | null }>();
  
  if (userId) {
    const bookStats = await prisma.$queryRaw<
      { bookId: string; attempted: bigint; correct: bigint; total: bigint }[]
    >`
      SELECT
        ch."bookId",
        COUNT(DISTINCT ua."questionId")               AS attempted,
        COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
        COUNT(*)                                       AS total
      FROM "UserAttempt" ua
      JOIN "Question" q  ON q.id  = ua."questionId"
      JOIN "Chapter"  ch ON ch.id = q."chapterId"
      WHERE ua."userId" = ${userId}
      GROUP BY ch."bookId"
    `;

    bookStatsMap = new Map(
      bookStats.map((r) => [
        r.bookId,
        {
          attempted: Number(r.attempted),
          accuracy: Number(r.total) > 0
            ? Math.round((Number(r.correct) / Number(r.total)) * 100)
            : null,
        },
      ])
    );
  }

  const bookData = books.map((b: (typeof books)[number]) => {
    const totalQuestions = b.chapters.reduce((sum: number, ch: { _count: { questions: number } }) => sum + ch._count.questions, 0);
    const hasAccess = isAdmin || accessibleIds.has(b.id);
    const hasFreeDemo = b.chapters.some((ch: { isFreeDemo: boolean }) => ch.isFreeDemo);
    const stats = bookStatsMap.get(b.id);

    return {
      id: b.id,
      name: b.name,
      subject: b.subject.name,
      exam: b.subject.exam.name,
      chapterCount: b.chapters.length,
      totalQuestions,
      hasAccess,
      hasFreeDemo,
      price: b.price,
      subjectColor: SUBJECT_COLORS[b.subject.name] || b.coverColor,
      attempted: stats?.attempted || 0,
      accuracy: stats?.accuracy ?? null,
    };
  });

  bookData.sort((a: { hasAccess: boolean; name: string }, b: { hasAccess: boolean; name: string }) => {
    if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 text-text-primary">Library</h1>
          <p className="text-body text-text-secondary mt-1">Browse books by exam</p>
        </div>
        <div className="flex items-center gap-3">
          <LibraryClient userId={userId} />
          {userId && (
            <a
              href="/library/wrong-questions"
              className="text-body-sm font-medium text-accent hover:text-accent-hover"
            >
              Wrong Questions →
            </a>
          )}
        </div>
      </div>

      {lastSession && (
        <Link
          href={`/books/${lastSession.chapter.bookId}/chapters/${lastSession.chapterId}/practice`}
          className="flex items-center justify-between p-4 rounded-xl bg-surface-secondary border border-accent/20 hover:border-accent/40 shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
              <Play className="h-5 w-5 fill-current" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-accent uppercase tracking-widest">Continue</p>
              <h3 className="text-body font-bold text-text-primary">
                {lastSession.chapter.book.name}
              </h3>
              <p className="text-caption text-text-secondary">
                {lastSession.chapter.name.split(" - ")[0]} • Q {lastSession.currentIndex + 1}/{lastSession.totalQuestions}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-text-tertiary group-hover:text-accent group-hover:translate-x-1 transition-all" />
        </Link>
      )}

      {!userId && (
        <div className="p-4 rounded-xl bg-surface-secondary border border-border-default">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-body-sm text-text-secondary">Sign in to track progress and access demo chapters.</p>
            <div className="flex gap-2 shrink-0">
              <a href="/login?callbackUrl=/library" className="px-4 py-2 bg-accent text-white rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity">Sign In</a>
              <a href="/register" className="px-4 py-2 bg-surface-tertiary border border-border-default text-text-primary rounded-lg font-semibold text-sm hover:bg-surface-hover transition-colors">Register</a>
            </div>
          </div>
        </div>
      )}

      {/* Coming Soon Section */}
      {comingSoonBooks.length > 0 && (
        <div className="p-4 rounded-xl bg-surface-secondary border border-border-default">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-accent" />
            <h2 className="text-body font-semibold text-text-primary">Coming Soon</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {comingSoonBooks.map((book) => (
              <div
                key={book.id}
                className="p-3 rounded-lg bg-surface-tertiary/50 border border-border-default/50"
              >
                <p className="text-[10px] font-medium text-text-tertiary uppercase tracking-wide">{book.subject.exam.name} • {book.subject.name}</p>
                <p className="text-body-sm font-semibold text-text-primary">{book.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <LibraryGrid books={bookData} />
    </div>
  );
}
