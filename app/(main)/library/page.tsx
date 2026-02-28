import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { SUBJECT_COLORS } from "@/lib/constants";
import LibraryGrid from "@/components/library/LibraryGrid";
import { getUserAccessibleBookIds } from "@/lib/access";

export default async function LibraryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  const [books, accessibleIds] = await Promise.all([
    prisma.book.findMany({
      include: {
        subject: { include: { exam: true } },
        chapters: {
          include: {
            _count: { select: { questions: true } },
          },
        },
      },
    }),
    getUserAccessibleBookIds(userId, session.user.role),
  ]);

  // Get user attempt counts per book
  const attempts = await prisma.userAttempt.groupBy({
    by: ["questionId"],
    where: { userId },
    _count: true,
  });

  const attemptedQuestionIds = new Set(attempts.map((a: { questionId: string }) => a.questionId));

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

  const bookData = books.map((b: (typeof books)[number]) => {
    const totalQuestions = b.chapters.reduce((sum: number, ch: { _count: { questions: number } }) => sum + ch._count.questions, 0);
    const hasAccess = isAdmin || accessibleIds.has(b.id);
    const hasFreeDemo = b.chapters.some((ch: { isFreeDemo: boolean }) => ch.isFreeDemo);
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
      price: b.price,
      subjectColor: SUBJECT_COLORS[b.subject.name] || b.coverColor,
      attempted: attemptInfo?.attempted || 0,
      accuracy,
    };
  });

  bookData.sort((a: { hasAccess: boolean; name: string }, b: { hasAccess: boolean; name: string }) => {
    if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary">Library</h1>
        <p className="text-body text-text-secondary mt-1">Browse your MCQ books</p>
      </div>

      <LibraryGrid books={bookData} />
    </div>
  );
}
