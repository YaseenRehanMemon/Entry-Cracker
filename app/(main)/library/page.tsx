import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Library | MCQ360" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import LibraryGrid from "@/components/library/LibraryGrid";
import LibraryClient from "@/components/library/LibraryClient";
import { getCachedBooks } from "@/lib/cached-queries";
import { getTotalQuestionCount, isHiddenFromStorefront } from "@/lib/catalog";
import { Play, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";

export default async function LibraryPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const [books, lastSession, comingSoonBooks] = await Promise.all([
    getCachedBooks(),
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
        subject: { include: { exam: true } },
      },
      orderBy: { name: "asc" },
    }).catch(() => []),
  ]);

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

  const isFlpBook = (book: Awaited<ReturnType<typeof getCachedBooks>>[number]) =>
    book.subject?.name === "Mock Tests" || book.slug?.startsWith("net-engineering-flp-") === true;

  const visibleBooks = books.filter((book) => !isHiddenFromStorefront(book));
  const flpBooks = visibleBooks.filter(isFlpBook);
  const regularBooks = visibleBooks.filter((book) => !isFlpBook(book));

  const bookGroups = regularBooks
    .reduce<{ exam: string; examSlug: string; books: { id: string; name: string; totalQuestions: number; chapterCount: number; subject: string; attempted: number; accuracy: number | null }[] }[]>((groups, book) => {
      const existing = groups.find((g) => g.examSlug === book.subject.exam.slug);
      const stats = bookStatsMap.get(book.id);
      const entry = {
        id: book.id,
        name: book.name,
        totalQuestions: getTotalQuestionCount(book),
        chapterCount: book.chapters.length,
        subject: book.subject.name,
        attempted: stats?.attempted || 0,
        accuracy: stats?.accuracy ?? null,
      };
      if (existing) {
        existing.books.push(entry);
      } else {
        groups.push({
          exam: book.subject.exam.name,
          examSlug: book.subject.exam.slug,
          books: [entry],
        });
      }
      return groups;
    }, [])
    .map((group) => ({
      ...group,
      books: group.books.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.exam.localeCompare(b.exam));

  const flpData = flpBooks.map((book) => ({
    id: book.id,
    name: book.name,
    exam: book.subject.exam.name,
    examSlug: book.subject.exam.slug,
    totalQuestions: getTotalQuestionCount(book),
    chapterCount: book.chapters.length,
  }));

  const comingSoonData = comingSoonBooks.map((book) => ({
    id: book.id,
    name: book.name,
    exam: book.subject.exam.name,
    subject: book.subject.name,
  }));

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <div className="w-0.5 h-5 sm:h-6 bg-accent rounded-full" />
            <h1 className="text-xl sm:text-h1 font-bold text-text-primary">Library</h1>
          </div>
          <p className="text-body-sm sm:text-body text-text-secondary ml-0 sm:ml-[18px]">
            Browse books by exam and subject, pick up where you left off
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <LibraryClient userId={userId} />
        </div>
      </div>

      {/* ── Continue Session Banner ── */}
      {lastSession && (
        <Link
          href={`/books/${lastSession.chapter.bookId}/chapters/${lastSession.chapterId}/practice`}
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-accent/75 p-4 sm:p-5 block"
        >
          {/* Subtle dot pattern */}
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0 backdrop-blur-sm ring-1 ring-white/10">
                <Play className="h-5 w-5 text-white fill-white ml-0.5" />
              </div>
              <div className="min-w-0">
                <p className="text-overline text-white/70">Continue Session</p>
                <h3 className="text-body font-bold text-white truncate">
                  {lastSession.chapter.book.name}
                </h3>
                <p className="text-body-sm text-white/60">
                  {lastSession.chapter.name.split(" - ")[0]} &middot; Question{" "}
                  {lastSession.currentIndex + 1} of {lastSession.totalQuestions}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-white/50 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
          </div>
        </Link>
      )}

      {/* ── Library Grid (Books / FLPs) ── */}
      <LibraryGrid
        bookGroups={bookGroups}
        flpBooks={flpData}
        isLoggedIn={Boolean(userId)}
      />

      {/* ── Coming Soon ── */}
      {comingSoonData.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg sm:text-h2 font-semibold text-text-primary">Coming Soon</h2>
            <span className="px-2 py-0.5 rounded-full bg-surface-tertiary text-caption text-text-tertiary">
              {comingSoonData.length} book{comingSoonData.length !== 1 ? "s" : ""}
            </span>
            <div className="flex-1 h-px bg-border-default" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {comingSoonData.map((book) => (
              <div
                key={book.id}
                className="rounded-xl border-2 border-dashed border-border-default/50 bg-surface-secondary/50 p-3 sm:p-4 hover:border-border-default/80 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Clock className="h-3.5 w-3.5 text-text-tertiary" />
                  <span className="text-overline text-text-tertiary">
                    {book.exam} &middot; {book.subject}
                  </span>
                </div>
                <p className="text-body font-semibold text-text-primary">{book.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
