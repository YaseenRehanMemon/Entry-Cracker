import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import { ChevronRight, BookOpen, Timer } from "lucide-react";

export default async function ChapterDetailPage({
  params,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { bookId, chapterId } = await params;
  const userId = session.user.id;

  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    include: {
      book: { include: { subject: { include: { exam: true } } } },
      _count: { select: { questions: true } },
    },
  });

  if (!chapter || chapter.bookId !== bookId) notFound();

  // Get user stats for this chapter
  const attempts = await prisma.userAttempt.findMany({
    where: { userId, question: { chapterId } },
    select: { isCorrect: true, questionId: true },
  });

  const solved = new Set(attempts.map((a: { questionId: string; isCorrect: boolean }) => a.questionId)).size;
  const correct = attempts.filter((a: { isCorrect: boolean }) => a.isCorrect).length;
  const accuracy = attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : null;

  // Best test score
  const bestTest = await prisma.testSession.findFirst({
    where: { userId, chapterId, status: "COMPLETED" },
    orderBy: { score: "desc" },
    select: { score: true },
  });

  return (
    <div className="space-y-6 max-w-[680px]">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-caption">
        <Link href="/library" className="text-text-secondary hover:text-text-primary transition-colors">
          Library
        </Link>
        <span className="text-text-tertiary">/</span>
        <Link href={`/books/${bookId}`} className="text-text-secondary hover:text-text-primary transition-colors">
          {chapter.book.name}
        </Link>
        <span className="text-text-tertiary">/</span>
        <span className="text-text-primary font-medium">{chapter.name}</span>
      </nav>

      <div>
        <h1 className="text-h1 text-text-primary">{chapter.name}</h1>
        <p className="text-body text-text-secondary mt-1">
          {chapter._count.questions} questions
        </p>
      </div>

      {/* Progress — inline bar */}
      {solved > 0 && (
        <div className="flex items-center gap-4">
          <ProgressBar value={solved} max={chapter._count.questions} className="flex-1" />
          <span className="text-body-sm font-medium text-text-primary shrink-0">
            {solved}/{chapter._count.questions} solved
          </span>
          {accuracy !== null && (
            <span className="text-body-sm text-text-secondary shrink-0">{accuracy}% accuracy</span>
          )}
          {bestTest?.score !== undefined && (
            <span className="text-body-sm text-text-secondary shrink-0">Best: {bestTest.score}%</span>
          )}
        </div>
      )}

      {/* Mode Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link href={`/books/${bookId}/chapters/${chapterId}/practice`}>
          <Card interactive>
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-accent shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="text-body font-semibold text-text-primary">Practice Mode</h3>
                <p className="text-caption text-text-secondary">Learn at your pace with explanations</p>
              </div>
              <ChevronRight className="h-4 w-4 text-text-tertiary shrink-0" />
            </div>
          </Card>
        </Link>

        <Link href={`/books/${bookId}/chapters/${chapterId}/test`}>
          <Card interactive>
            <div className="flex items-center gap-3">
              <Timer className="h-5 w-5 text-warning shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="text-body font-semibold text-text-primary">Test Mode</h3>
                <p className="text-caption text-text-secondary">Timed exam simulation</p>
              </div>
              <ChevronRight className="h-4 w-4 text-text-tertiary shrink-0" />
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
