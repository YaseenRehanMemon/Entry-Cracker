import "dotenv/config";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db";

interface ImportedQuestion {
  sourceId: string;
}

interface ImportedChapter {
  name: string;
  slug: string;
  sortOrder: number;
  isFreeDemo: boolean;
  questions: ImportedQuestion[];
}

interface ImportedBook {
  slug: string;
  chapters: ImportedChapter[];
}

const INPUT_DIR = process.env.EXPORT_DIR || "./tmp_reports/dogar-mdcat-split";
const TARGET_SLUGS = new Set([
  "dogar-mdcat-biology",
  "dogar-mdcat-chemistry",
  "dogar-mdcat-physics",
  "dogar-mdcat-computer-science",
]);

async function applyBookSplit(bookSlug: string) {
  const filePath = join(INPUT_DIR, bookSlug, "book.json");
  if (!existsSync(filePath)) {
    throw new Error(`Split file not found: ${filePath}`);
  }

  const splitBook = JSON.parse(readFileSync(filePath, "utf8")) as ImportedBook;
  const existingBook = await prisma.book.findUnique({
    where: { slug: bookSlug },
    include: {
      chapters: {
        include: {
          _count: {
            select: { questions: true, practiceSessions: true, testSessions: true, reports: true },
          },
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!existingBook) {
    throw new Error(`Book not found in database: ${bookSlug}`);
  }

  const existingChapterMap = new Map(existingBook.chapters.map((chapter) => [chapter.slug, chapter]));
  const reusableLegacyChapters = existingBook.chapters.filter(
    (chapter) => !splitBook.chapters.some((incoming) => incoming.slug === chapter.slug)
  );

  const chapterIdMap = new Map<string, string>();
  let reusableIndex = 0;

  for (const incomingChapter of splitBook.chapters) {
    const exactMatch = existingChapterMap.get(incomingChapter.slug);

    if (exactMatch) {
      chapterIdMap.set(incomingChapter.slug, exactMatch.id);
      continue;
    }

    const reusable = reusableLegacyChapters[reusableIndex];
    reusableIndex += 1;

    if (reusable) {
      await prisma.chapter.update({
        where: { id: reusable.id },
        data: {
          name: incomingChapter.name,
          slug: incomingChapter.slug,
          sortOrder: incomingChapter.sortOrder,
          isFreeDemo: incomingChapter.isFreeDemo,
        },
      });
      chapterIdMap.set(incomingChapter.slug, reusable.id);
      continue;
    }

    const created = await prisma.chapter.create({
      data: {
        name: incomingChapter.name,
        slug: incomingChapter.slug,
        sortOrder: incomingChapter.sortOrder,
        isFreeDemo: incomingChapter.isFreeDemo,
        bookId: existingBook.id,
      },
    });
    chapterIdMap.set(incomingChapter.slug, created.id);
  }

  for (const incomingChapter of splitBook.chapters) {
    const chapterId = chapterIdMap.get(incomingChapter.slug);
    if (!chapterId) continue;

    await prisma.chapter.update({
      where: { id: chapterId },
      data: {
        name: incomingChapter.name,
        sortOrder: incomingChapter.sortOrder,
        isFreeDemo: incomingChapter.isFreeDemo,
      },
    });

    if (incomingChapter.questions.length > 0) {
      await prisma.question.updateMany({
        where: {
          sourceId: { in: incomingChapter.questions.map((question) => question.sourceId) },
        },
        data: { chapterId },
      });
    }
  }

  const activeChapterIds = new Set(Array.from(chapterIdMap.values()));
  const obsoleteChapters = await prisma.chapter.findMany({
    where: {
      bookId: existingBook.id,
      id: { notIn: Array.from(activeChapterIds) },
    },
    include: {
      _count: {
        select: { questions: true, practiceSessions: true, testSessions: true, reports: true },
      },
    },
  });

  for (const chapter of obsoleteChapters) {
    const hasDependencies =
      chapter._count.questions > 0 ||
      chapter._count.practiceSessions > 0 ||
      chapter._count.testSessions > 0 ||
      chapter._count.reports > 0;

    if (!hasDependencies) {
      await prisma.chapter.delete({ where: { id: chapter.id } });
    }
  }

  const finalState = await prisma.chapter.findMany({
    where: { bookId: existingBook.id },
    orderBy: { sortOrder: "asc" },
    select: {
      slug: true,
      name: true,
      isFreeDemo: true,
      _count: { select: { questions: true } },
    },
  });

  return { bookSlug, chapters: finalState };
}

async function main() {
  const targets = process.argv.slice(2);
  const slugs = targets.length > 0 ? targets : Array.from(TARGET_SLUGS);

  for (const slug of slugs) {
    if (!TARGET_SLUGS.has(slug)) {
      throw new Error(`Refusing to update non-target book: ${slug}`);
    }
  }

  for (const slug of slugs) {
    console.log(`Applying split for ${slug}...`);
    const result = await applyBookSplit(slug);
    for (const chapter of result.chapters) {
      const freeLabel = chapter.isFreeDemo ? " [FREE]" : "";
      console.log(`  - ${chapter.slug}: ${chapter._count.questions} questions${freeLabel}`);
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
