import { prisma } from "@/lib/db";

export const FLP_SUBJECT_NAME = "Mock Tests";
export const DEFAULT_FLP_TIME_LIMIT_MS = 3 * 60 * 60 * 1000;

export function isFlpBookLike(book: {
  subject?: { name?: string | null } | null;
  slug?: string | null;
}) {
  return (
    book.subject?.name === FLP_SUBJECT_NAME ||
    book.slug?.startsWith("net-engineering-flp-") === true
  );
}

export async function getFlpBook(bookId: string) {
  return prisma.book.findUnique({
    where: { id: bookId },
    include: {
      subject: { include: { exam: true } },
      chapters: {
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { questions: true } },
        },
      },
    },
  });
}

export async function getOrderedFlpQuestions(bookId: string) {
  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: {
      subject: { include: { exam: true } },
      chapters: {
        orderBy: { sortOrder: "asc" },
        include: {
          questions: {
            orderBy: { sourceId: "asc" },
            include: {
              options: {
                orderBy: { key: "asc" },
                select: { id: true, key: true, text: true, isCorrect: true },
              },
              tags: { include: { tag: { select: { name: true } } } },
            },
          },
          _count: { select: { questions: true } },
        },
      },
    },
  });

  if (!book || !isFlpBookLike(book)) {
    return null;
  }

  const orderedQuestions = book.chapters.flatMap((chapter) =>
    chapter.questions.map((question, index) => ({
      ...question,
      orderIndexBase: index,
      sectionName: chapter.name,
      chapterId: chapter.id,
      chapterName: chapter.name,
    }))
  );

  return {
    book,
    questions: orderedQuestions,
    totalQuestions: orderedQuestions.length,
  };
}
