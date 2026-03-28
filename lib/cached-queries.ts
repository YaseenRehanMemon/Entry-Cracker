import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { FLP_SUBJECT_NAME } from "@/lib/flps";

export const getCachedBooks = unstable_cache(
  async () => {
    return prisma.book.findMany({
      include: {
        subject: { include: { exam: true } },
        chapters: {
          include: { _count: { select: { questions: true } } },
        },
      },
    });
  },
  ["books-structural"],
  { revalidate: 3600, tags: ["books"] }
);

export const getCachedBook = unstable_cache(
  async (bookId: string) => {
    return prisma.book.findUnique({
      where: { id: bookId },
      include: {
        subject: { include: { exam: true } },
        chapters: {
          orderBy: { sortOrder: "asc" },
          include: { _count: { select: { questions: true } } },
        },
      },
    });
  },
  ["book-structural"],
  { revalidate: 3600, tags: ["books"] }
);

export const getCachedChapter = unstable_cache(
  async (chapterId: string) => {
    return prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        book: { include: { subject: { include: { exam: true } } } },
        _count: { select: { questions: true } },
      },
    });
  },
  ["chapter-structural"],
  { revalidate: 3600, tags: ["chapters"] }
);

export const getCachedBooksForMockTests = unstable_cache(
  async () => {
    return prisma.book.findMany({
      where: {
        subject: {
          name: FLP_SUBJECT_NAME,
        },
      },
      include: {
        subject: { include: { exam: true } },
        chapters: {
          select: { id: true, name: true, isFreeDemo: true, _count: { select: { questions: true } } },
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { name: "asc" },
    });
  },
  ["books-mock-tests"],
  { revalidate: 3600, tags: ["books"] }
);
