import "dotenv/config";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db";

const EXPORT_DIR = process.env.EXPORT_DIR || "./mcq_exports";
const BATCH_SIZE = 500;
const CONCURRENCY_LIMIT = 5;

interface ExportedQuestion {
  sourceId: string;
  questionText: string;
  explanation1?: string | null;
  explanation2?: string | null;
  difficulty: string;
  options: Array<{
    key: string;
    text: string;
    isCorrect: boolean;
  }>;
  tags: string[];
  examHistory: Array<{
    examName: string;
    year: number;
    session?: string | null;
  }>;
}

interface ExportedChapter {
  name: string;
  slug: string;
  sortOrder: number;
  isFreeDemo: boolean;
  questions: ExportedQuestion[];
}

interface ExportedBook {
  name: string;
  slug: string;
  description?: string | null;
  coverColor: string;
  price: number;
  subject: string;
  exam: string;
  chapters: ExportedChapter[];
  _meta: {
    exportedAt: string;
    totalChapters: number;
    totalQuestions: number;
  };
}

async function exportChapter(bookId: string, chapterId: string): Promise<{ questions: ExportedQuestion[]; count: number }> {
  const questions: ExportedQuestion[] = [];
  let skip = 0;
  let hasMore = true;

  while (hasMore) {
    const batch = await prisma.question.findMany({
      where: { chapterId },
      skip,
      take: BATCH_SIZE,
      include: {
        options: true,
        tags: {
          include: {
            tag: true,
          },
        },
        examHistory: true,
      },
    });

    if (batch.length === 0) {
      hasMore = false;
    } else {
      questions.push(
        ...batch.map((q) => ({
          sourceId: q.sourceId,
          questionText: q.questionText,
          explanation1: q.explanation1,
          explanation2: q.explanation2,
          difficulty: q.difficulty,
          options: q.options.map((opt) => ({
            key: opt.key,
            text: opt.text,
            isCorrect: opt.isCorrect,
          })),
          tags: q.tags.map((t) => t.tag.name),
          examHistory: q.examHistory.map((eh) => ({
            examName: eh.examName,
            year: eh.year,
            session: eh.session,
          })),
        }))
      );
      skip += BATCH_SIZE;
    }
  }

  return { questions, count: questions.length };
}

async function exportBook(
  bookId: string,
  bookName: string,
  progressCallback: (msg: string) => void
): Promise<{ exportedBook: ExportedBook; chapters: ExportedChapter[] } | null> {
  progressCallback(`  Fetching book metadata...`);

  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: {
      subject: {
        include: {
          exam: true,
        },
      },
    },
  });

  if (!book) {
    progressCallback(`  ✗ Book not found`);
    return null;
  }

  progressCallback(`  Fetching chapters...`);
  const chapters = await prisma.chapter.findMany({
    where: { bookId },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      sortOrder: true,
      isFreeDemo: true,
    },
  });

  progressCallback(`  Found ${chapters.length} chapters, processing...`);

  const exportedChapters: ExportedChapter[] = [];
  let totalQuestions = 0;

  for (let i = 0; i < chapters.length; i++) {
    const chapter = chapters[i];
    progressCallback(`  [${i + 1}/${chapters.length}] Exporting chapter: ${chapter.name}`);

    const { questions, count } = await exportChapter(bookId, chapter.id);
    totalQuestions += count;

    exportedChapters.push({
      name: chapter.name,
      slug: chapter.slug,
      sortOrder: chapter.sortOrder,
      isFreeDemo: chapter.isFreeDemo,
      questions,
    });

    progressCallback(`  [${i + 1}/${chapters.length}] ✓ ${chapter.name}: ${count} questions`);
  }

  const exportedBook: ExportedBook = {
    name: book.name,
    slug: book.slug,
    description: book.description,
    coverColor: book.coverColor,
    price: book.price,
    subject: book.subject.name,
    exam: book.subject.exam.name,
    chapters: exportedChapters,
    _meta: {
      exportedAt: new Date().toISOString(),
      totalChapters: chapters.length,
      totalQuestions,
    },
  };

  return { exportedBook, chapters: exportedChapters };
}

async function processBook(
  book: { id: string; name: string; slug: string },
  index: number,
  total: number
): Promise<{
  slug: string;
  name: string;
  chapters: number;
  questions: number;
  file: string;
} | null> {
  const prefix = `[${index + 1}/${total}]`;
  const log = (msg: string) => console.log(`${prefix} ${msg}`);

  log(`Starting: ${book.name}`);

  try {
    const result = await exportBook(book.id, book.name, log);

    if (!result) {
      log(`✗ Failed to export`);
      return null;
    }

    const { exportedBook, chapters } = result;

    const bookDir = join(EXPORT_DIR, book.slug);
    if (!existsSync(bookDir)) {
      mkdirSync(bookDir, { recursive: true });
    }

    log(`Writing chapter files...`);
    for (const chapter of chapters) {
      const chapterFilePath = join(bookDir, `${chapter.slug}.json`);
      writeFileSync(
        chapterFilePath,
        JSON.stringify(
          {
            name: chapter.name,
            slug: chapter.slug,
            sortOrder: chapter.sortOrder,
            isFreeDemo: chapter.isFreeDemo,
            questions: chapter.questions,
            _meta: {
              exportedAt: exportedBook._meta.exportedAt,
              totalQuestions: chapter.questions.length,
            },
          },
          null,
          2
        )
      );
    }

    const filePath = join(bookDir, "book.json");
    writeFileSync(filePath, JSON.stringify(exportedBook, null, 2));

    log(`✓ Complete: ${exportedBook._meta.totalChapters} chapters, ${exportedBook._meta.totalQuestions} questions`);

    return {
      slug: book.slug,
      name: book.name,
      chapters: exportedBook._meta.totalChapters,
      questions: exportedBook._meta.totalQuestions,
      file: filePath,
    };
  } catch (error) {
    log(`✗ Error: ${error}`);
    return null;
  }
}

async function processBatch(
  books: Array<{ id: string; name: string; slug: string }>,
  startIndex: number,
  totalBooks: number
): Promise<Array<{
  slug: string;
  name: string;
  chapters: number;
  questions: number;
  file: string;
} | null>> {
  const promises = books.map((book, i) => processBook(book, startIndex + i, totalBooks));
  return Promise.all(promises);
}

async function main() {
  console.log("Starting book export (v2 - parallel)...\n");
  console.log(`Config: batch_size=${BATCH_SIZE}, concurrency=${CONCURRENCY_LIMIT}\n`);

  const books = await prisma.book.findMany({
    select: { id: true, name: true, slug: true },
  });

  console.log(`Found ${books.length} books to export\n`);

  if (!existsSync(EXPORT_DIR)) {
    mkdirSync(EXPORT_DIR, { recursive: true });
  }

  const summary = {
    exportedAt: new Date().toISOString(),
    totalBooks: books.length,
    books: [] as Array<{
      slug: string;
      name: string;
      chapters: number;
      questions: number;
      file: string;
    }>,
  };

  const startTime = Date.now();

  for (let i = 0; i < books.length; i += CONCURRENCY_LIMIT) {
    const batch = books.slice(i, Math.min(i + CONCURRENCY_LIMIT, books.length));
    console.log(`\n--- Processing batch ${Math.floor(i / CONCURRENCY_LIMIT) + 1} (${batch.length} books) ---\n`);

    const results = await processBatch(batch, i, books.length);

    for (const result of results) {
      if (result) {
        summary.books.push(result);
      }
    }
  }

  const summaryPath = join(EXPORT_DIR, "export-summary.json");
  writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const totalQuestions = summary.books.reduce((sum, b) => sum + b.questions, 0);
  const totalChapters = summary.books.reduce((sum, b) => sum + b.chapters, 0);

  console.log(`\n========================================`);
  console.log(`✅ Export complete!`);
  console.log(`========================================`);
  console.log(`Time: ${elapsed}s`);
  console.log(`Books: ${summary.books.length}/${summary.totalBooks}`);
  console.log(`Chapters: ${totalChapters}`);
  console.log(`Questions: ${totalQuestions}`);
  console.log(`Export directory: ${EXPORT_DIR}`);
  console.log(`Summary file: ${summaryPath}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });