import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { bookId } = await params;
  const userId = session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: {
      subject: { include: { exam: true } },
      chapters: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { questions: true } } },
      },
      userAccess: { where: { userId }, select: { id: true } },
    },
  });

  if (!book) notFound();

  const hasBookAccess = isAdmin || book.userAccess.length > 0;

  // Get per-chapter attempt stats
  const chapterAttempts = await prisma.userAttempt.findMany({
    where: {
      userId,
      question: { chapter: { bookId } },
    },
    select: {
      isCorrect: true,
      questionId: true,
      question: { select: { chapterId: true } },
    },
  });

  const chapterStats = new Map<string, { solved: Set<string>; correct: number; total: number }>();
  for (const a of chapterAttempts) {
    const cid = a.question.chapterId;
    const entry = chapterStats.get(cid) || { solved: new Set(), correct: 0, total: 0 };
    entry.solved.add(a.questionId);
    entry.total++;
    if (a.isCorrect) entry.correct++;
    chapterStats.set(cid, entry);
  }

  const totalQuestions = book.chapters.reduce((sum, ch) => sum + ch._count.questions, 0);
  const totalSolved = new Set(chapterAttempts.map((a) => a.questionId)).size;
  const totalCorrect = chapterAttempts.filter((a) => a.isCorrect).length;
  const overallAccuracy = chapterAttempts.length > 0
    ? Math.round((totalCorrect / chapterAttempts.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/library"
        className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Library
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-h1 text-text-primary">{book.name}</h1>
        <p className="text-body text-text-secondary mt-1">
          {book.subject.exam.name} &middot; {book.subject.name} &middot;{" "}
          {book.chapters.length} chapters &middot; {totalQuestions.toLocaleString()} MCQs
        </p>
      </div>

      {/* Stats */}
      {totalSolved > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <Card compact>
            <p className="text-h2 text-text-primary">{totalSolved.toLocaleString()}</p>
            <p className="text-caption text-text-tertiary">Attempted</p>
          </Card>
          <Card compact>
            <p className="text-h2 text-text-primary">{overallAccuracy}%</p>
            <p className="text-caption text-text-tertiary">Accuracy</p>
          </Card>
          <Card compact>
            <p className="text-h2 text-text-primary">
              {chapterStats.size}/{book.chapters.length}
            </p>
            <p className="text-caption text-text-tertiary">Chapters</p>
          </Card>
        </div>
      )}

      {/* Chapters */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Chapters</h2>
        <div className="bg-surface-secondary border border-border-default rounded-[12px] divide-y divide-border-default overflow-hidden">
          {book.chapters.map((ch, i) => {
            const stats = chapterStats.get(ch.id);
            const canAccess = hasBookAccess || ch.isFreeDemo;
            const solved = stats?.solved.size || 0;
            const accuracy = stats && stats.total > 0
              ? Math.round((stats.correct / stats.total) * 100) : null;

            return (
              <div key={ch.id} className="px-4 py-3">
                {canAccess ? (
                  <Link
                    href={`/books/${bookId}/chapters/${ch.id}`}
                    className="flex items-center gap-3 group"
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${solved > 0 ? "bg-accent" : "bg-border-strong"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-body font-medium text-text-primary group-hover:text-accent transition-colors">
                          {i + 1}. {ch.name}
                        </span>
                        {ch.isFreeDemo && <Badge variant="accent">FREE</Badge>}
                      </div>
                      <p className="text-body-sm text-text-tertiary">
                        {ch._count.questions} MCQs
                        {solved > 0 && ` · ${solved} solved`}
                        {accuracy !== null && ` · ${accuracy}%`}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 opacity-50">
                    <Lock className="h-4 w-4 text-text-tertiary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-body text-text-primary">
                        {i + 1}. {ch.name}
                      </span>
                      <p className="text-body-sm text-text-tertiary">
                        {ch._count.questions} MCQs &middot; Premium
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
