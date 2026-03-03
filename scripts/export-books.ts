/**
 * Export all book data from PostgreSQL to organized JSON files
 *
 * Usage: npx tsx scripts/export-books.ts
 *
 * This script exports:
 * - All books with their chapters, questions, options, tags, and exam history
 * - Organized by book slug in folders
 * - Keeps data in sync with database
 */

import "dotenv/config";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db";

const EXPORT_DIR = process.env.EXPORT_DIR || "./mcq_exports";
const SEED_DATA_DIR = process.env.SEED_DATA_DIR || "./mcq_extraction";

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

async function exportBook(bookId: string): Promise<ExportedBook | null> {
  console.log(`Exporting book: ${bookId}...`);

  const book = await prisma.book.findUnique({
    where: { id: bookId },
    include: {
      subject: {
        include: {
          exam: true,
        },
      },
      chapters: {
        orderBy: { sortOrder: "asc" },
        include: {
          questions: {
            include: {
              options: true,
              tags: {
                include: {
                  tag: true,
                },
              },
              examHistory: true,
            },
          },
        },
      },
    },
  });

  if (!book) {
    console.warn(`Book not found: ${bookId}`);
    return null;
  }

  const exportedBook: ExportedBook = {
    name: book.name,
    slug: book.slug,
    description: book.description,
    coverColor: book.coverColor,
    price: book.price,
    subject: book.subject.name,
    exam: book.subject.exam.name,
    chapters: book.chapters.map((chapter) => ({
      name: chapter.name,
      slug: chapter.slug,
      sortOrder: chapter.sortOrder,
      isFreeDemo: chapter.isFreeDemo,
      questions: chapter.questions.map((q) => ({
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
      })),
    })),
    _meta: {
      exportedAt: new Date().toISOString(),
      totalChapters: book.chapters.length,
      totalQuestions: book.chapters.reduce(
        (sum, ch) => sum + ch.questions.length,
        0
      ),
    },
  };

  return exportedBook;
}

async function main() {
  console.log("Starting book export...\n");

  // Get all books
  const books = await prisma.book.findMany({
    select: { id: true, name: true, slug: true },
  });

  console.log(`Found ${books.length} books to export\n`);

  // Create export directory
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

  // Export each book
  for (const book of books) {
    try {
      const exportedBook = await exportBook(book.id);

      if (exportedBook) {
        // Create book-specific folder
        const bookDir = join(EXPORT_DIR, book.slug);
        if (!existsSync(bookDir)) {
          mkdirSync(bookDir, { recursive: true });
        }

        // Write full book JSON
        const filePath = join(bookDir, "book.json");
        writeFileSync(filePath, JSON.stringify(exportedBook, null, 2));

        // Write chapter-wise JSON files
        for (const chapter of exportedBook.chapters) {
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

        summary.books.push({
          slug: book.slug,
          name: book.name,
          chapters: exportedBook._meta.totalChapters,
          questions: exportedBook._meta.totalQuestions,
          file: filePath,
        });

        console.log(
          `✓ ${book.name}: ${exportedBook._meta.totalChapters} chapters, ${exportedBook._meta.totalQuestions} questions`
        );
      }
    } catch (error) {
      console.error(`✗ Error exporting ${book.name}:`, error);
    }
  }

  // Write summary file
  const summaryPath = join(EXPORT_DIR, "export-summary.json");
  writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

  console.log(`\n✅ Export complete!`);
  console.log(`Total books: ${summary.totalBooks}`);
  console.log(`Export directory: ${EXPORT_DIR}`);
  console.log(`Summary file: ${summaryPath}`);

  // Print stats
  const totalQuestions = summary.books.reduce((sum, b) => sum + b.questions, 0);
  const totalChapters = summary.books.reduce((sum, b) => sum + b.chapters, 0);
  console.log(`\nTotal: ${totalChapters} chapters, ${totalQuestions} questions`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
