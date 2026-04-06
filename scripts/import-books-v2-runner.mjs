import "dotenv/config";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db.ts";

const EXPORT_DIR = process.env.EXPORT_DIR || "./mcq_exports";

let cuidCounter = 0;
function cuid() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  cuidCounter++;
  return `c${timestamp}${random}${cuidCounter.toString(36)}`;
}

async function ensureSubject(examName, subjectName) {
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

async function importBook(bookSlug) {
  const bookDir = join(EXPORT_DIR, bookSlug);
  const publishableFile = join(bookDir, "book.publishable.json");
  const bookFile = existsSync(publishableFile) ? publishableFile : join(bookDir, "book.json");

  if (!existsSync(bookFile)) {
    console.error(`Book file not found: ${bookFile}`);
    return { success: false, stats: { chapters: 0, questions: 0, new: 0, updated: 0, skipped: 0 } };
  }

  console.log(`\nImporting book: ${bookSlug} from ${bookFile}...`);

  const bookData = JSON.parse(readFileSync(bookFile, "utf-8"));
  const stats = { chapters: 0, questions: 0, new: 0, updated: 0, skipped: 0 };

  const { subjectId } = await ensureSubject(bookData.exam, bookData.subject);

  await prisma.$transaction(async (tx) => {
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

    const allTagNames = new Set();
    for (const ch of bookData.chapters) {
      for (const q of ch.questions) {
        for (const tag of q.tags) allTagNames.add(tag);
      }
    }

    const tagArray = Array.from(allTagNames);
    if (tagArray.length > 0) {
      await tx.$executeRawUnsafe(
        `INSERT INTO "Tag" (id, name) VALUES ${tagArray.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(", ")} ON CONFLICT (name) DO NOTHING`,
        ...tagArray.flatMap((name) => [cuid(), name])
      );
    }
    const tags = await tx.tag.findMany({ where: { name: { in: tagArray } } });
    const tagIdMap = new Map(tags.map((t) => [t.name, t.id]));

    const chaptersToDelete = new Set(existingChapterMap.keys());
    const newChapters = [];
    const updatedChapters = [];

    for (const ch of bookData.chapters) {
      chaptersToDelete.delete(ch.slug);
      const existingId = existingChapterMap.get(ch.slug);
      const chapterId = existingId || cuid();

      if (existingId) updatedChapters.push({ id: chapterId, data: ch });
      else newChapters.push({ id: chapterId, data: ch });
    }

    if (chaptersToDelete.size > 0) {
      const idsToDelete = Array.from(chaptersToDelete).map((slug) => existingChapterMap.get(slug));
      await tx.question.deleteMany({ where: { chapterId: { in: idsToDelete } } });
      await tx.chapter.deleteMany({ where: { id: { in: idsToDelete } } });
    }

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

    for (const { id, data: ch } of updatedChapters) {
      await tx.chapter.update({
        where: { id },
        data: { name: ch.name, sortOrder: ch.sortOrder, isFreeDemo: ch.isFreeDemo },
      });
    }

    const chapterIdMap = new Map();
    for (const { id, data: ch } of [...newChapters, ...updatedChapters]) chapterIdMap.set(ch.slug, id);
    for (const [slug, id] of existingChapterMap) {
      if (!chapterIdMap.has(slug)) chapterIdMap.set(slug, id);
    }

    stats.chapters = bookData.chapters.length;

    const newQuestions = [];
    const updatedQuestions = [];
    const skippedQuestions = [];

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
          if (hasChanges) updatedQuestions.push({ q, chapterSlug: ch.slug });
          else skippedQuestions.push(q);
        }
      }
    }

    stats.questions = bookData.chapters.reduce((sum, ch) => sum + ch.questions.length, 0);
    stats.new = newQuestions.length;
    stats.updated = updatedQuestions.length;
    stats.skipped = skippedQuestions.length;

    const questionIdMap = new Map();
    for (const { q } of [...newQuestions, ...updatedQuestions]) questionIdMap.set(q.sourceId, cuid());
    for (const { q } of updatedQuestions) questionIdMap.set(q.sourceId, existingQuestionMap.get(q.sourceId).id);

    if (newQuestions.length > 0) {
      await tx.question.createMany({
        data: newQuestions.map(({ q, chapterSlug }) => ({
          id: questionIdMap.get(q.sourceId),
          sourceId: q.sourceId,
          questionText: q.questionText,
          explanation1: q.explanation1 ?? null,
          explanation2: q.explanation2 ?? null,
          difficulty: q.difficulty,
          chapterId: chapterIdMap.get(chapterSlug),
        })),
      });
    }

    for (const { q } of updatedQuestions) {
      await tx.question.update({
        where: { id: questionIdMap.get(q.sourceId) },
        data: {
          questionText: q.questionText,
          explanation1: q.explanation1 ?? null,
          explanation2: q.explanation2 ?? null,
          difficulty: q.difficulty,
        },
      });
    }

    const allTouchedQuestionIds = [...newQuestions, ...updatedQuestions].map(({ q }) => questionIdMap.get(q.sourceId));
    if (allTouchedQuestionIds.length > 0) {
      await tx.option.deleteMany({ where: { questionId: { in: allTouchedQuestionIds } } });
      await tx.questionTag.deleteMany({ where: { questionId: { in: allTouchedQuestionIds } } });
      await tx.examHistory.deleteMany({ where: { questionId: { in: allTouchedQuestionIds } } });

      const optionRows = [];
      const questionTagRows = [];
      const examHistoryRows = [];

      for (const { q } of [...newQuestions, ...updatedQuestions]) {
        const questionId = questionIdMap.get(q.sourceId);
        for (const option of q.options) {
          optionRows.push({
            id: cuid(),
            key: option.key,
            text: option.text,
            isCorrect: option.isCorrect,
            questionId,
          });
        }
        for (const tag of q.tags) {
          const tagId = tagIdMap.get(tag);
          if (tagId) questionTagRows.push({ questionId, tagId });
        }
        for (const h of q.examHistory) {
          examHistoryRows.push({
            id: cuid(),
            examName: h.examName,
            year: h.year,
            session: h.session ?? null,
            questionId,
          });
        }
      }

      if (optionRows.length > 0) await tx.option.createMany({ data: optionRows });
      if (questionTagRows.length > 0) await tx.questionTag.createMany({ data: questionTagRows, skipDuplicates: true });
      if (examHistoryRows.length > 0) await tx.examHistory.createMany({ data: examHistoryRows });
    }
  }, { timeout: 120000 });

  return { success: true, stats };
}

async function main() {
  const bookSlug = process.argv[2];
  if (!bookSlug) {
    console.error("Usage: node --experimental-strip-types scripts/import-books-v2-runner.mjs [book-slug]");
    process.exit(1);
  }

  const result = await importBook(bookSlug);
  if (!result.success) process.exit(1);

  console.log("\nImport complete.");
  console.log(JSON.stringify(result.stats, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
