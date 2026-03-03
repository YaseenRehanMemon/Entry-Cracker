/**
 * Import book data from JSON files back into PostgreSQL
 *
 * Usage: npx tsx scripts/import-books.ts [book-slug]
 *
 * If no book slug is provided, it will attempt to import all books from the export directory.
 *
 * WARNING: This will DELETE existing data before importing to avoid duplicates.
 */

import "dotenv/config";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db";

const EXPORT_DIR = process.env.EXPORT_DIR || "./mcq_exports";

interface ImportedQuestion {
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

interface ImportedChapter {
  name: string;
  slug: string;
  sortOrder: number;
  isFreeDemo: boolean;
  questions: ImportedQuestion[];
}

interface ImportedBook {
  name: string;
  slug: string;
  description?: string | null;
  coverColor: string;
  price: number;
  subject: string;
  exam: string;
  chapters: ImportedChapter[];
}

async function ensureSubject(examName: string, subjectName: string) {
  // Find or create exam
  let exam = await prisma.exam.findUnique({
    where: { slug: examName.toLowerCase().replace(/\s+/g, "-") },
  });

  if (!exam) {
    exam = await prisma.exam.create({
      data: {
        name: examName,
        slug: examName.toLowerCase().replace(/\s+/g, "-"),
      },
    });
    console.log(`  Created exam: ${exam.name}`);
  }

  // Find or create subject
  let subject = await prisma.subject.findUnique({
    where: { slug_examId: { slug: subjectName.toLowerCase().replace(/\s+/g, "-"), examId: exam.id } },
  });

  if (!subject) {
    subject = await prisma.subject.create({
      data: {
        name: subjectName,
        slug: subjectName.toLowerCase().replace(/\s+/g, "-"),
        examId: exam.id,
      },
    });
    console.log(`  Created subject: ${subject.name}`);
  }

  return subject;
}

async function importBook(bookSlug: string): Promise<boolean> {
  const bookDir = join(EXPORT_DIR, bookSlug);
  const bookFile = join(bookDir, "book.json");

  if (!existsSync(bookFile)) {
    console.error(`Book file not found: ${bookFile}`);
    return false;
  }

  console.log(`\nImporting book: ${bookSlug}...`);

  const bookData: ImportedBook = JSON.parse(readFileSync(bookFile, "utf-8"));

  // Ensure subject exists
  const subject = await ensureSubject(bookData.exam, bookData.subject);

  // Find or create book
  let book = await prisma.book.findUnique({
    where: { slug: bookData.slug },
  });

  if (book) {
    console.log(`  Book exists, deleting existing data...`);
    // Get all chapters for this book
    const chapters = await prisma.chapter.findMany({
      where: { bookId: book.id },
      select: { id: true },
    });

    // Delete questions first (they have relations to chapters)
    for (const chapter of chapters) {
      await prisma.question.deleteMany({
        where: { chapterId: chapter.id },
      });
    }

    // Now delete chapters
    await prisma.chapter.deleteMany({
      where: { bookId: book.id },
    });

    // Delete existing book
    await prisma.book.delete({
      where: { id: book.id },
    });
  }

  // Create book
  book = await prisma.book.create({
    data: {
      name: bookData.name,
      slug: bookData.slug,
      description: bookData.description,
      coverColor: bookData.coverColor,
      price: bookData.price,
      subjectId: subject.id,
    },
  });

  console.log(`  Created book: ${book.name}`);

  // Import chapters
  let totalQuestions = 0;

  // First, collect all unique tags across all questions to create them in batch
  const allTagNames = new Set<string>();
  for (const chapterData of bookData.chapters) {
    for (const questionData of chapterData.questions) {
      for (const tagName of questionData.tags) {
        allTagNames.add(tagName);
      }
    }
  }

  // Create all tags in batch using upsert
  const tagMap = new Map<string, string>();
  if (allTagNames.size > 0) {
    const existingTags = await prisma.tag.findMany({
      where: { name: { in: Array.from(allTagNames) } },
    });
    existingTags.forEach((tag) => tagMap.set(tag.name, tag.id));

    const newTags = Array.from(allTagNames)
      .filter((name) => !tagMap.has(name))
      .map((name) => ({ name }));

    if (newTags.length > 0) {
      const created = await prisma.tag.createMany({
        data: newTags,
        skipDuplicates: true,
      });
      // Fetch created tags to get IDs
      const createdTags = await prisma.tag.findMany({
        where: { name: { in: newTags.map((t) => t.name) } },
      });
      createdTags.forEach((tag) => tagMap.set(tag.name, tag.id));
    }
  }

  // Process all chapters and build all data first
  const allChaptersData = bookData.chapters.map((ch) => ({
    ...ch,
    tempId: ch.slug,
  }));

  // Create all chapters
  const createdChapters = await prisma.chapter.createMany({
    data: allChaptersData.map((ch) => ({
      name: ch.name,
      slug: ch.slug,
      sortOrder: ch.sortOrder,
      isFreeDemo: ch.isFreeDemo,
      bookId: book.id,
    })),
  });

  console.log(`  Created ${createdChapters.count} chapters`);

  // Get all created chapters
  const chapters = await prisma.chapter.findMany({
    where: { bookId: book.id },
    select: { id: true, slug: true },
  });
  const chapterMap = new Map(chapters.map((ch) => [ch.slug, ch.id]));

  // Build all questions data with chapter reference
  const allQuestions: Array<{
    sourceId: string;
    questionText: string;
    explanation1: string | null;
    explanation2: string | null;
    difficulty: string;
    chapterId: string;
    chapterSlug: string;
    options: { key: string; text: string; isCorrect: boolean }[];
    tags: string[];
    examHistory: { examName: string; year: number; session: string | null }[];
  }> = [];

  for (const chapterData of bookData.chapters) {
    const chapterId = chapterMap.get(chapterData.slug);
    if (!chapterId) continue;

    for (const questionData of chapterData.questions) {
      allQuestions.push({
        sourceId: questionData.sourceId,
        questionText: questionData.questionText,
        explanation1: questionData.explanation1 ?? null,
        explanation2: questionData.explanation2 ?? null,
        difficulty: questionData.difficulty,
        chapterId,
        chapterSlug: chapterData.slug,
        options: questionData.options,
        tags: questionData.tags,
        examHistory: questionData.examHistory.map((h) => ({
          examName: h.examName,
          year: h.year,
          session: h.session ?? null,
        })),
      });
    }
  }

  // Create all questions
  await prisma.question.createMany({
    data: allQuestions.map((q) => ({
      sourceId: q.sourceId,
      questionText: q.questionText,
      explanation1: q.explanation1,
      explanation2: q.explanation2,
      difficulty: q.difficulty,
      chapterId: q.chapterId,
    })),
    skipDuplicates: true,
  });

  console.log(`  Created ${allQuestions.length} questions`);

  // Get all created questions
  const questions = await prisma.question.findMany({
    where: { chapterId: { in: Array.from(chapterMap.values()) } },
    select: { id: true, sourceId: true },
  });
  const questionIdMap = new Map(questions.map((q) => [q.sourceId, q.id]));

  // Create all options
  const allOptions = allQuestions.flatMap((q) => {
    const questionId = questionIdMap.get(q.sourceId);
    if (!questionId) return [];
    return q.options.map((opt) => ({
      key: opt.key,
      text: opt.text,
      isCorrect: opt.isCorrect,
      questionId,
    }));
  });

  if (allOptions.length > 0) {
    await prisma.option.createMany({
      data: allOptions,
    });
    console.log(`  Created ${allOptions.length} options`);
  }

  // Create all QuestionTag relations
  const allQuestionTags = allQuestions.flatMap((q) => {
    const questionId = questionIdMap.get(q.sourceId);
    if (!questionId) return [];
    return q.tags.map((tagName) => {
      const tagId = tagMap.get(tagName);
      return tagId ? { questionId, tagId } : null;
    }).filter(Boolean) as Array<{ questionId: string; tagId: string }>;
  });

  if (allQuestionTags.length > 0) {
    await prisma.questionTag.createMany({
      data: allQuestionTags,
      skipDuplicates: true,
    });
    console.log(`  Created ${allQuestionTags.length} question tags`);
  }

  // Create all exam history
  const allExamHistory = allQuestions.flatMap((q) => {
    const questionId = questionIdMap.get(q.sourceId);
    if (!questionId) return [];
    return q.examHistory.map((hist) => ({
      examName: hist.examName,
      year: hist.year,
      session: hist.session ?? null,
      questionId,
    }));
  });

  if (allExamHistory.length > 0) {
    await prisma.examHistory.createMany({
      data: allExamHistory,
    });
    console.log(`  Created ${allExamHistory.length} exam history records`);
  }

  totalQuestions = allQuestions.length;

  console.log(`  Imported ${bookData.chapters.length} chapters with ${totalQuestions} questions`);
  return true;
}

async function main() {
  const bookSlug = process.argv[2];

  if (bookSlug) {
    // Import specific book
    const success = await importBook(bookSlug);
    if (success) {
      console.log(`\n✅ Successfully imported: ${bookSlug}`);
    } else {
      console.log(`\n❌ Failed to import: ${bookSlug}`);
      process.exit(1);
    }
  } else {
    // Import all books from export directory
    console.log("Importing all books from export directory...\n");

    const summaryFile = join(EXPORT_DIR, "export-summary.json");
    if (!existsSync(summaryFile)) {
      console.error(`Summary file not found: ${summaryFile}`);
      console.error("Please run the export script first or specify a book slug.");
      process.exit(1);
    }

    const summary = JSON.parse(readFileSync(summaryFile, "utf-8"));

    for (const book of summary.books) {
      await importBook(book.slug);
    }

    console.log(`\n✅ Successfully imported all ${summary.books.length} books!`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
