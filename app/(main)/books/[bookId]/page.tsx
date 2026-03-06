import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import { ArrowRight } from "lucide-react";
import ChapterGrid from "@/components/book/ChapterGrid";
import { hasBookAccess as checkBookAccess } from "@/lib/access";
import { getCachedBook } from "@/lib/cached-queries";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { bookId } = await params;
  const userId = session?.user?.id;
  const role = session?.user?.role || "USER";

  const book = await getCachedBook(bookId);
  if (!book) notFound();

  const hasBookAccessResult = userId ? await checkBookAccess(userId, role, bookId) : false;

  // Get active practice sessions (only if logged in)
  let activeSessionMap = new Map<string, any>();
  if (userId) {
    const activeSessions = await prisma.practiceSession.findMany({
      where: {
        userId,
        isComplete: false,
        chapter: { bookId },
      },
      select: { chapterId: true, currentIndex: true, totalQuestions: true },
    });
    activeSessionMap = new Map(activeSessions.map((s) => [s.chapterId, s]));
  }

  // Get per-chapter + book-level attempt stats via DB aggregation (only if logged in)
  let chapterStatsMap = new Map<string, { solved: number; correct: number; total: number }>();
  let bookTotals = [{ solved: BigInt(0), correct: BigInt(0), total: BigInt(0) }];

  if (userId) {
    const [chapterStatsRaw, bookTotalsRaw] = await Promise.all([
      prisma.$queryRaw<
        { chapterId: string; solved: bigint; correct: bigint; total: bigint }[]
      >`
        SELECT
          q."chapterId",
          COUNT(DISTINCT ua."questionId")               AS solved,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*)                                       AS total
        FROM "UserAttempt" ua
        JOIN "Question" q  ON q.id  = ua."questionId"
        JOIN "Chapter"  ch ON ch.id = q."chapterId"
        WHERE ua."userId" = ${userId}
          AND ch."bookId" = ${bookId}
        GROUP BY q."chapterId"
      `,
      prisma.$queryRaw<[{ solved: bigint; correct: bigint; total: bigint }]>`
        SELECT
          COUNT(DISTINCT ua."questionId")               AS solved,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*)                                       AS total
        FROM "UserAttempt" ua
        JOIN "Question" q  ON q.id  = ua."questionId"
        JOIN "Chapter"  ch ON ch.id = q."chapterId"
        WHERE ua."userId" = ${userId}
          AND ch."bookId" = ${bookId}
      `,
    ]);
    
    chapterStatsMap = new Map(
      chapterStatsRaw.map((r) => [r.chapterId, {
        solved: Number(r.solved),
        correct: Number(r.correct),
        total: Number(r.total),
      }])
    );
    bookTotals = bookTotalsRaw as any;
  }

  const totalQuestions = book.chapters.reduce((sum: number, ch: { _count: { questions: number } }) => sum + ch._count.questions, 0);
  const totalSolved   = Number(bookTotals[0]?.solved  ?? 0);
  const totalCorrect  = Number(bookTotals[0]?.correct ?? 0);
  const totalAttempts  = Number(bookTotals[0]?.total   ?? 0);
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const mastery = totalQuestions > 0 ? Math.round((totalSolved / totalQuestions) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-caption">
        <Link href="/library" className="text-text-secondary hover:text-text-primary transition-colors">
          Library
        </Link>
        <span className="text-text-tertiary">/</span>
        <span className="text-text-primary font-medium">{book.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-baseline justify-between">
        <h1 className="text-h1 text-text-primary">{book.name}</h1>
        <Badge variant="neutral">{book.subject.exam.name} · {book.subject.name}</Badge>
      </div>

      {/* Stat bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "TOTAL MCQs", value: totalQuestions.toLocaleString(), border: "border-accent" },
          { label: "SOLVED", value: totalSolved.toLocaleString(), border: "border-success" },
          { label: "ACCURACY", value: `${overallAccuracy}%`, border: "border-[#10B981]" },
          { label: "MASTERY", value: `${mastery}%`, border: "border-warning" },
        ].map((s) => (
          <div key={s.label} className={`bg-surface-tertiary rounded-md p-3 border-l-[3px] ${s.border}`}>
            <p className="text-overline text-text-tertiary">{s.label}</p>
            <p className="text-h3 text-text-primary mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Upsell banner for locked books */}
      {!hasBookAccessResult && (
        <Link
          href={userId ? "/pricing" : `/login?callback=/books/${bookId}`}
          className="block p-4 rounded-lg bg-accent-subtle border border-accent/20 hover:bg-accent-subtle/80 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-body font-semibold text-accent flex items-center gap-2">
                {userId ? "Unlock this book" : "Sign in to unlock full access"}
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </p>
              <p className="text-body-sm text-text-secondary mt-0.5">
                {book.price > 0 
                  ? `Get full access to all chapters for Rs. ${book.price.toLocaleString()}`
                  : "Sign in to start practicing all chapters."}
              </p>
            </div>
            {book.price > 0 && <span className="text-h3 font-bold text-accent">Rs. {book.price.toLocaleString()}</span>}
          </div>
        </Link>
      )}

      {/* Chapters */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">
          Chapters <span className="text-text-tertiary font-normal">({book.chapters.length})</span>
        </h2>
        <ChapterGrid
          bookId={bookId}
          chapters={book.chapters.map((ch: any, i: number) => {
            const stats = chapterStatsMap.get(ch.id);
            const canAccess = hasBookAccessResult || ch.isFreeDemo;
            const solved = stats?.solved || 0;
            const accuracy = stats && stats.total > 0
              ? Math.round((stats.correct / stats.total) * 100) : null;
            const progress = ch._count.questions > 0
              ? Math.round((solved / ch._count.questions) * 100) : 0;

            const resumeSession = activeSessionMap.get(ch.id) ?? null;

            return {
              id: ch.id,
              name: ch.name,
              index: i + 1,
              questionCount: ch._count.questions,
              isFreeDemo: ch.isFreeDemo,
              canAccess,
              solved,
              progress,
              accuracy,
              resumeSession,
            };
          })}
        />
      </div>
    </div>
  );
}
