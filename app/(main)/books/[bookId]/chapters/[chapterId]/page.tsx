import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import { ArrowLeft, ArrowRight, BookOpen, Timer } from "lucide-react";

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

  const solved = new Set(attempts.map((a) => a.questionId)).size;
  const correct = attempts.filter((a) => a.isCorrect).length;
  const accuracy = attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : null;

  // Best test score
  const bestTest = await prisma.testSession.findFirst({
    where: { userId, chapterId, status: "COMPLETED" },
    orderBy: { score: "desc" },
    select: { score: true },
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <Link
        href={`/books/${bookId}`}
        className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> {chapter.book.name}
      </Link>

      <div>
        <h1 className="text-h1 text-text-primary">{chapter.name}</h1>
        <p className="text-body text-text-secondary mt-1">
          {chapter._count.questions} MCQs
        </p>
      </div>

      {/* Progress */}
      {solved > 0 && (
        <div className="space-y-2">
          <h2 className="text-overline text-text-tertiary">Your Progress</h2>
          <ProgressBar value={solved} max={chapter._count.questions} />
          <p className="text-body-sm text-text-secondary">
            {solved}/{chapter._count.questions} solved
            {accuracy !== null && ` · ${accuracy}% accuracy`}
            {bestTest?.score !== undefined && ` · Best test: ${bestTest.score}%`}
          </p>
        </div>
      )}

      {/* Mode Cards */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Choose Mode</h2>
        <div className="space-y-3">
          <Link href={`/books/${bookId}/chapters/${chapterId}/practice`}>
            <Card interactive className="group">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-[10px] bg-accent-subtle flex items-center justify-center shrink-0">
                  <BookOpen className="h-5 w-5 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-h3 text-text-primary mb-1">Practice Mode</h3>
                  <p className="text-body text-text-secondary">
                    Solve one by one with instant feedback. See explanations
                    after each question. No timer. Learn at your pace.
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-text-tertiary mt-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>
            </Card>
          </Link>

          <Link href={`/books/${bookId}/chapters/${chapterId}/test`}>
            <Card interactive className="group">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-[10px] bg-warning-bg flex items-center justify-center shrink-0">
                  <Timer className="h-5 w-5 text-warning" />
                </div>
                <div className="flex-1">
                  <h3 className="text-h3 text-text-primary mb-1">Test Mode</h3>
                  <p className="text-body text-text-secondary">
                    Timed exam simulation. See results only after submission.
                    Real exam feel.
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-text-tertiary mt-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
