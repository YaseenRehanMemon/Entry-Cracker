import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import PracticeClient from "./PracticeClient";
import { hasBookAccess } from "@/lib/access";
import { getMappedNoteForChapter } from "@/lib/teacher-notes";

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
  searchParams: Promise<{ count?: string; difficulty?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { bookId, chapterId } = await params;
  const { count, difficulty: difficultyParam } = await searchParams;
  const userId = session.user.id;
  const limit = count ? parseInt(count) : 20;
  const difficulty =
    difficultyParam === "EASY" || difficultyParam === "MEDIUM" || difficultyParam === "HARD"
      ? difficultyParam
      : null;

  // 1. Check access
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    select: {
      id: true,
      slug: true,
      isFreeDemo: true,
      bookId: true,
      name: true,
      book: { select: { name: true, slug: true } },
    },
  });

  if (!chapter || chapter.bookId !== bookId) notFound();

  const canAccess =
    chapter.isFreeDemo ||
    (await hasBookAccess(userId, session.user.role, bookId));

  if (!canAccess) redirect(`/books/${bookId}?error=AccessDenied`);

  // 2. Fetch initial questions (Page 1) + Session
  const PAGE_SIZE = 20;
  const fetchCount = Math.min(limit, PAGE_SIZE);

  const [totalQuestions, questions, dbSession] = await Promise.all([
    prisma.question.count({ where: difficulty ? { chapterId, difficulty } : { chapterId } }),
    prisma.question.findMany({
      where: difficulty ? { chapterId, difficulty } : { chapterId },
      include: {
        options: {
          select: { id: true, key: true, text: true, isCorrect: true },
        },
        tags: { include: { tag: { select: { name: true } } } },
        examHistory: { select: { examName: true, year: true, session: true } },
      },
      orderBy: { sourceId: "asc" },
      take: fetchCount,
    }),
    difficulty
      ? Promise.resolve(null)
      : prisma.practiceSession.findUnique({
          where: { userId_chapterId: { userId, chapterId } },
        }),
  ]);

  const finalTotalQuestions = Math.min(totalQuestions, limit);
  const totalPages = Math.ceil(finalTotalQuestions / PAGE_SIZE);
  const noteMapping = await getMappedNoteForChapter(chapter.book.slug, chapter.slug);

  return (
    <PracticeClient
      bookId={bookId}
      chapterId={chapterId}
      userId={userId}
      initialQuestions={questions as any}
      initialTotalQuestions={finalTotalQuestions}
      initialTotalPages={totalPages}
      initialChapterName={chapter.name}
      initialBookName={chapter.book.name}
      difficulty={difficulty}
      noteLink={noteMapping ? {
        href: `/books/${noteMapping.bookId}/notes/${noteMapping.noteSlug}`,
        label: noteMapping.label,
      } : null}
      dbSession={dbSession ? {
        ...dbSession,
        startedAt: dbSession.startedAt.toISOString(),
        lastActiveAt: dbSession.lastActiveAt.toISOString(),
      } : null}
    />
  );
}
