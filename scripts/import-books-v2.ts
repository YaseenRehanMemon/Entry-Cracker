/**
 * Import book data from JSON files back into PostgreSQL (Optimized v2)
 * 
 * Optimizations:
 * - Client-side ID generation (cuid) - no need to fetch back created records
 * - Bulk createMany with skipDuplicates - handles escaping safely
 * - Single transaction - atomic and faster
 * - Upsert logic - only create/update what changed
 *
 * Usage: npx tsx scripts/import-books-v2.ts [book-slug]
 */

import "dotenv/config";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db";

const EXPORT_DIR = process.env.EXPORT_DIR || "./mcq_exports";

let cuidCounter = 0;
function cuid(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  cuidCounter++;
  return `c${timestamp}${random}${cuidCounter.toString(36)}`;
}

interface ImportedQuestion {
  sourceId: string;
  questionText: string;
  explanation1?: string | null;
  explanation2?: string | null;
  difficulty: string;
  options: Array<{ key: string; text: string; isCorrect: boolean }>;
  tags: string[];
  examHistory: Array<{ examName: string; year: number; session?: string | null }>;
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
  const examSlug = examName.toLowerCase().replace(/\s+/g, "-");
  const subjectSlug = subjectName.toLowerCase().replace(/\s+/g, "-");

  const exam = await prisma.exam.upsert({
    where: { slug: examSlug },
    create: { id: cuid(), name: examName, slug: examSlug },
    update: { name: examName },
  });

  const subject = await prisma.subject.upsert({
    where: { slug_examId: { slug: subjectSlug, examId: exam.id } },
    create: { id: cuid(), name: subjectName, slug: subjectSlug, examId: exam.id },
    update: { name: subjectName },
  });

  return { subjectId: subject.id, examId: exam.id };
}

async function importBook(bookSlug: string): Promise<{ success: boolean; stats: { chapters: number; questions: number; new: number; updated: number; skipped: number } }> {
  const bookDir = join(EXPORT_DIR, bookSlug);
  const bookFile = join(bookDir, "book.json");

  if (!existsSync(bookFile)) {
    console.error(`Book file not found: ${bookFile}`);
    return { success: false, stats: { chapters: 0, questions: 0, new: 0, updated: 0, skipped: 0 } };
  }

  console.log(`\nImporting book: ${bookSlug}...`);

  const bookData: ImportedBook = JSON.parse(readFileSync(bookFile, "utf-8"));
  const stats = { chapters: 0, questions: 0, new: 0, updated: 0, skipped: 0 };

  const { subjectId } = await ensureSubject(bookData.exam, bookData.subject);

  await prisma.$transaction(async (tx) => {
    // Upsert book
    const book = await tx.book.upsert({
      where: { slug: bookData.slug },
      create: {
        id: cuid(),
        name: bookData.name,
        slug: bookData.slug,
        description: bookData.description ?? null,
        coverColor: bookData.coverColor,
        price: bookData.price,
        subjectId,
      },
      update: {
        name: bookData.name,
        description: bookData.description ?? null,
        coverColor: bookData.coverColor,
        price: bookData.price,
        subjectId,
      },
    });
    const bookId = book.id;

    // Get existing chapters and questions
    const existingChapters = await tx.chapter.findMany({
      where: { bookId },
      select: { id: true, slug: true },
    });
    const existingChapterMap = new Map(existingChapters.map((c) => [c.slug, c.id]));

    const existingQuestions = await tx.question.findMany({
      where: { chapter: { bookId } },
      select: { id: true, sourceId: true, questionText: true, explanation1: true, explanation2: true, difficulty: true },
    });
    const existingQuestionMap = new Map(existingQuestions.map((q) => [q.sourceId, q]));

    // Collect all tags
    const allTagNames = new Set<string>();
    for (const ch of bookData.chapters) {
      for (const q of ch.questions) {
        for (const tag of q.tags) allTagNames.add(tag);
      }
    }

    // Upsert tags efficiently
    const tagArray = Array.from(allTagNames);
    if (tagArray.length > 0) {
      await tx.$executeRawUnsafe(
        `INSERT INTO "Tag" (id, name) VALUES ${tagArray.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(', ')} ON CONFLICT (name) DO NOTHING`,
        ...tagArray.flatMap((name) => [cuid(), name])
      );
    }
    const tags = await tx.tag.findMany({ where: { name: { in: tagArray } } });
    const tagIdMap = new Map(tags.map((t) => [t.name, t.id]));

    // Track chapters to delete
    const chaptersToDelete = new Set(existingChapterMap.keys());
    const newChapters: Array<{ id: string; data: ImportedChapter }> = [];
    const updatedChapters: Array<{ id: string; data: ImportedChapter }> = [];

    for (const ch of bookData.chapters) {
      chaptersToDelete.delete(ch.slug);
      const existingId = existingChapterMap.get(ch.slug);
      const chapterId = existingId || cuid();

      if (existingId) {
        updatedChapters.push({ id: chapterId, data: ch });
      } else {
        newChapters.push({ id: chapterId, data: ch });
      }
    }

    // Delete removed chapters
    if (chaptersToDelete.size > 0) {
      const idsToDelete = Array.from(chaptersToDelete).map((slug) => existingChapterMap.get(slug)!);
      await tx.question.deleteMany({ where: { chapterId: { in: idsToDelete } } });
      await tx.chapter.deleteMany({ where: { id: { in: idsToDelete } } });
    }

    // Create new chapters
    if (newChapters.length > 0) {
      await tx.chapter.createMany({
        data: newChapters.map(({ id, data: ch }) => ({
          id,
          name: ch.name,
          slug: ch.slug,
          sortOrder: ch.sortOrder,
          isFreeDemo: ch.isFreeDemo,
          bookId,
        })),
      });
    }

    // Update existing chapters
    for (const { id, data: ch } of updatedChapters) {
      await tx.chapter.update({
        where: { id },
        data: { name: ch.name, sortOrder: ch.sortOrder, isFreeDemo: ch.isFreeDemo },
      });
    }

    // Build chapter ID map
    const chapterIdMap = new Map<string, string>();
    for (const { id, data: ch } of [...newChapters, ...updatedChapters]) {
      chapterIdMap.set(ch.slug, id);
    }
    for (const [slug, id] of existingChapterMap) {
      if (!chapterIdMap.has(slug)) chapterIdMap.set(slug, id);
    }

    stats.chapters = bookData.chapters.length;

    // Categorize questions
    const newQuestions: Array<{ q: ImportedQuestion; chapterSlug: string }> = [];
    const updatedQuestions: Array<{ q: ImportedQuestion; chapterSlug: string }> = [];
    const skippedQuestions: Array<ImportedQuestion> = [];

    for (const ch of bookData.chapters) {
      for (const q of ch.questions) {
        const existing = existingQuestionMap.get(q.sourceId);
        if (!existing) {
          newQuestions.push({ q, chapterSlug: ch.slug });
        } else {
          const hasChanges =
            existing.questionText !== q.questionText ||
            existing.explanation1 !== (q.explanation1 ?? null) ||
            existing.explanation2 !== (q.explanation2 ?? null) ||
            existing.difficulty !== q.difficulty;

          if (hasChanges) {
            updatedQuestions.push({ q, chapterSlug: ch.slug });
          } else {
            skippedQuestions.push(q);
          }
        }
      }
    }

    stats.questions = bookData.chapters.reduce((sum, ch) => sum + ch.questions.length, 0);
    stats.new = newQuestions.length;
    stats.updated = updatedQuestions.length;
    stats.skipped = skippedQuestions.length;

    // Generate IDs for questions
    const questionIdMap = new Map<string, string>();
    for (const { q } of [...newQuestions, ...updatedQuestions]) {
      questionIdMap.set(q.sourceId, cuid());
    }

    // For updated questions, use existing ID
    for (const { q } of updatedQuestions) {
      questionIdMap.set(q.sourceId, existingQuestionMap.get(q.sourceId)!.id);
    }

    // Insert new questions
    if (newQuestions.length > 0) {
      await tx.question.createMany({
        data: newQuestions.map(({ q, chapterSlug }) => ({
          id: questionIdMap.get(q.sourceId)!,
          sourceId: q.sourceId,
          questionText: q.questionText,
          explanation1: q.explanation1 ?? null,
          explanation2: q.explanation2 ?? null,
          difficulty: q.difficulty,
          chapterId: chapterIdMap.get(chapterSlug)!,
        })),
      });
    }

    // Update existing questions
    for (const { q } of updatedQuestions) {
      await tx.question.update({
        where: { id: questionIdMap.get(q.sourceId)! },
        data: {
          questionText: q.questionText,
          explanation1: q.explanation1 ?? null,
          explanation2: q.explanation2 ?? null,
          difficulty: q.difficulty,
        },
      });
    }

    // Delete related data for updated questions
    if (updatedQuestions.length > 0) {
      const updateIds = updatedQuestions.map(({ q }) => questionIdMap.get(q.sourceId)!);
      await tx.option.deleteMany({ where: { questionId: { in: updateIds } } });
      await tx.questionTag.deleteMany({ where: { questionId: { in: updateIds } } });
      await tx.examHistory.deleteMany({ where: { questionId: { in: updateIds } } });
    }

    // Prepare all related data
    const allQuestionsToProcess = [...newQuestions, ...updatedQuestions];

    // Bulk insert options
    const optionsData = allQuestionsToProcess.flatMap(({ q }) => {
      const questionId = questionIdMap.get(q.sourceId)!;
      return q.options.map((opt) => ({
        id: cuid(),
        key: opt.key,
        text: opt.text,
        isCorrect: opt.isCorrect,
        questionId,
      }));
    });

    if (optionsData.length > 0) {
      await tx.option.createMany({ data: optionsData });
    }

    // Bulk insert question tags
    const qtData = allQuestionsToProcess.flatMap(({ q }) => {
      const questionId = questionIdMap.get(q.sourceId)!;
      return q.tags
        .map((tagName) => {
          const tagId = tagIdMap.get(tagName);
          return tagId ? { questionId, tagId } : null;
        })
        .filter(Boolean) as Array<{ questionId: string; tagId: string }>;
    });

    if (qtData.length > 0) {
      await tx.questionTag.createMany({ data: qtData, skipDuplicates: true });
    }

    // Bulk insert exam history
    const ehData = allQuestionsToProcess.flatMap(({ q }) => {
      const questionId = questionIdMap.get(q.sourceId)!;
      return q.examHistory.map((eh) => ({
        id: cuid(),
        examName: eh.examName,
        year: eh.year,
        session: eh.session ?? null,
        questionId,
      }));
    });

    if (ehData.length > 0) {
      await tx.examHistory.createMany({ data: ehData });
    }
  }, { timeout: 300000 });

  console.log(`  Stats: ${stats.chapters} chapters, ${stats.questions} questions (${stats.new} new, ${stats.updated} updated, ${stats.skipped} skipped)`);
  return { success: true, stats };
}

async function main() {
  const bookSlug = process.argv[2];
  const startTime = Date.now();

  if (bookSlug) {
    const result = await importBook(bookSlug);
    if (result.success) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`\n✅ Successfully imported: ${bookSlug} in ${elapsed}s`);
    } else {
      console.log(`\n❌ Failed to import: ${bookSlug}`);
      process.exit(1);
    }
  } else {
    console.log("Importing all books from export directory...\n");

    const summaryFile = join(EXPORT_DIR, "export-summary.json");
    if (!existsSync(summaryFile)) {
      console.error(`Summary file not found: ${summaryFile}`);
      process.exit(1);
    }

    const summary = JSON.parse(readFileSync(summaryFile, "utf-8"));
    const totals = { chapters: 0, questions: 0, new: 0, updated: 0, skipped: 0 };

    for (const book of summary.books) {
      const result = await importBook(book.slug);
      if (result.success) {
        totals.chapters += result.stats.chapters;
        totals.questions += result.stats.questions;
        totals.new += result.stats.new;
        totals.updated += result.stats.updated;
        totals.skipped += result.stats.skipped;
      }
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n========================================`);
    console.log(`✅ Import complete in ${elapsed}s`);
    console.log(`========================================`);
    console.log(`Books: ${summary.books.length}`);
    console.log(`Chapters: ${totals.chapters}`);
    console.log(`Questions: ${totals.questions} (${totals.new} new, ${totals.updated} updated, ${totals.skipped} skipped)`);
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