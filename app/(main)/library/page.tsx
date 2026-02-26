import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { Lock, ArrowRight } from "lucide-react";
import { SUBJECT_COLORS } from "@/lib/constants";

export default async function LibraryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  const books = await prisma.book.findMany({
    include: {
      subject: { include: { exam: true } },
      chapters: {
        include: {
          _count: { select: { questions: true } },
        },
      },
      userAccess: {
        where: { userId },
        select: { id: true },
      },
    },
  });

  // Get user attempt counts per book
  const attempts = await prisma.userAttempt.groupBy({
    by: ["questionId"],
    where: { userId },
    _count: true,
    _max: { isCorrect: true },
  });

  const attemptedQuestionIds = new Set(attempts.map((a) => a.questionId));

  // Get question-to-book mapping
  const questionBooks = await prisma.question.findMany({
    where: { id: { in: Array.from(attemptedQuestionIds) } },
    select: { id: true, chapter: { select: { bookId: true } } },
  });

  const bookAttemptMap = new Map<string, { attempted: number; total: number }>();
  for (const q of questionBooks) {
    const entry = bookAttemptMap.get(q.chapter.bookId) || { attempted: 0, total: 0 };
    entry.attempted++;
    bookAttemptMap.set(q.chapter.bookId, entry);
  }

  // Get accuracy per book
  const correctByBook = await prisma.userAttempt.findMany({
    where: { userId },
    select: {
      isCorrect: true,
      question: { select: { chapter: { select: { bookId: true } } } },
    },
  });

  const bookAccuracyMap = new Map<string, { correct: number; total: number }>();
  for (const a of correctByBook) {
    const bid = a.question.chapter.bookId;
    const entry = bookAccuracyMap.get(bid) || { correct: 0, total: 0 };
    entry.total++;
    if (a.isCorrect) entry.correct++;
    bookAccuracyMap.set(bid, entry);
  }

  const bookData = books.map((b) => {
    const totalQuestions = b.chapters.reduce((sum, ch) => sum + ch._count.questions, 0);
    const hasAccess = isAdmin || b.userAccess.length > 0;
    const hasFreeDemo = b.chapters.some((ch) => ch.isFreeDemo);
    const attemptInfo = bookAttemptMap.get(b.id);
    const accuracyInfo = bookAccuracyMap.get(b.id);
    const accuracy = accuracyInfo && accuracyInfo.total > 0
      ? Math.round((accuracyInfo.correct / accuracyInfo.total) * 100) : null;

    return {
      id: b.id,
      name: b.name,
      subject: b.subject.name,
      exam: b.subject.exam.name,
      chapterCount: b.chapters.length,
      totalQuestions,
      hasAccess,
      hasFreeDemo,
      subjectColor: SUBJECT_COLORS[b.subject.name] || b.coverColor,
      attempted: attemptInfo?.attempted || 0,
      accuracy,
    };
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-h1 text-text-primary">Library</h1>
        <p className="text-body text-text-secondary mt-1">Browse your MCQ books</p>
      </div>

      <div className="space-y-3">
        {bookData.map((book) => (
          <Link key={book.id} href={`/books/${book.id}`} className="block">
            <Card interactive className="flex items-start gap-4">
              {/* Color bar */}
              <div
                className="w-1 self-stretch rounded-full shrink-0"
                style={{ backgroundColor: book.subjectColor }}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="text-h3 text-text-primary">{book.name}</h3>
                  {!book.hasAccess && <Lock className="h-4 w-4 text-text-tertiary" />}
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="neutral">{book.exam}</Badge>
                  <span className="text-body-sm text-text-secondary">
                    {book.chapterCount} chapters &middot; {book.totalQuestions.toLocaleString()} MCQs
                  </span>
                </div>

                {book.hasAccess && book.attempted > 0 && (
                  <div className="space-y-1.5">
                    <ProgressBar
                      value={book.attempted}
                      max={book.totalQuestions}
                      thin
                    />
                    <p className="text-caption text-text-tertiary">
                      {Math.round((book.attempted / book.totalQuestions) * 100)}% complete
                      {book.accuracy !== null && ` · ${book.accuracy}% accuracy`}
                    </p>
                  </div>
                )}

                {!book.hasAccess && book.hasFreeDemo && (
                  <p className="text-caption text-accent">Free demo available</p>
                )}
              </div>

              <ArrowRight className="h-4 w-4 text-text-tertiary shrink-0 mt-1" />
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
