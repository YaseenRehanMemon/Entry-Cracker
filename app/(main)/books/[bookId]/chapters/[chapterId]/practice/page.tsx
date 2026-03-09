import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import PracticeClient from "./PracticeClient";
import { hasBookAccess } from "@/lib/access";

export default async function PracticePage({
  params,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { bookId, chapterId } = await params;
  const userId = session.user.id;

  // 1. Check access
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    select: { id: true, isFreeDemo: true, bookId: true, name: true, book: { select: { name: true } } },
  });

  if (!chapter || chapter.bookId !== bookId) notFound();

  const canAccess =
    chapter.isFreeDemo ||
    (await hasBookAccess(userId, session.user.role, bookId));

  if (!canAccess) redirect(`/books/${bookId}?error=AccessDenied`);

  // 2. Fetch initial questions (Page 1) + Session
  const PAGE_SIZE = 20;
  const [totalQuestions, questions, dbSession] = await Promise.all([
    prisma.question.count({ where: { chapterId } }),
    prisma.question.findMany({
      where: { chapterId },
      include: {
        options: {
          select: { id: true, key: true, text: true, isCorrect: true },
        },
        tags: { include: { tag: { select: { name: true } } } },
        examHistory: { select: { examName: true, year: true, session: true } },
      },
      orderBy: { sourceId: "asc" },
      take: PAGE_SIZE,
    }),
    prisma.practiceSession.findUnique({
      where: { userId_chapterId: { userId, chapterId } },
    }),
  ]);

  const totalPages = Math.ceil(totalQuestions / PAGE_SIZE);

  return (
    <PracticeClient
      bookId={bookId}
      chapterId={chapterId}
      userId={userId}
      initialQuestions={questions as any}
      initialTotalQuestions={totalQuestions}
      initialTotalPages={totalPages}
      initialChapterName={chapter.name}
      initialBookName={chapter.book.name}
      dbSession={dbSession ? {
        ...dbSession,
        startedAt: dbSession.startedAt.toISOString(),
        lastActiveAt: dbSession.lastActiveAt.toISOString(),
      } : null}
    />
  );
}
