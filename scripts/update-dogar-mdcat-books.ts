import "dotenv/config";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db";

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

const INPUT_DIR = process.env.EXPORT_DIR || "./tmp_reports/dogar-mdcat-split";
const TARGET_SLUGS = new Set([
  "dogar-mdcat-biology",
  "dogar-mdcat-chemistry",
  "dogar-mdcat-physics",
  "dogar-mdcat-computer-science",
]);

async function ensureSubject(examName: string, subjectName: string) {
  const examSlug = examName.toLowerCase().replace(/\s+/g, "-");
  const subjectSlug = subjectName.toLowerCase().replace(/\s+/g, "-");

  const exam = await prisma.exam.upsert({
    where: { slug: examSlug },
    create: { name: examName, slug: examSlug },
    update: { name: examName },
  });

  const subject = await prisma.subject.upsert({
    where: { slug_examId: { slug: subjectSlug, examId: exam.id } },
    create: { name: subjectName, slug: subjectSlug, examId: exam.id },
    update: { name: subjectName },
  });

  return subject.id;
}

async function updateBook(bookSlug: string) {
  const bookFile = join(INPUT_DIR, bookSlug, "book.json");
  if (!existsSync(bookFile)) {
    throw new Error(`Book file not found: ${bookFile}`);
  }

  const bookData = JSON.parse(readFileSync(bookFile, "utf8")) as ImportedBook;
  const subjectId = await ensureSubject(bookData.exam, bookData.subject);

  const existingBook = await prisma.book.findUnique({
    where: { slug: bookSlug },
    include: {
      chapters: {
        include: {
          testSessions: { select: { id: true } },
          practiceSessions: { select: { id: true } },
          reports: { select: { id: true } },
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!existingBook) {
    throw new Error(`Existing DB book not found for slug: ${bookSlug}`);
  }

  await prisma.book.update({
    where: { id: existingBook.id },
    data: {
      name: bookData.name,
      description: bookData.description ?? null,
      coverColor: bookData.coverColor,
      price: bookData.price,
      subjectId,
    },
  });

  const existingChapterMap = new Map(existingBook.chapters.map((chapter) => [chapter.slug, chapter]));
  const reusableLegacyChapters = existingBook.chapters.filter(
    (chapter) => !bookData.chapters.some((incoming) => incoming.slug === chapter.slug)
  );

  const chapterIdMap = new Map<string, string>();
  const reusedChapterIds = new Set<string>();
  let reusableIndex = 0;

  for (const incomingChapter of bookData.chapters) {
    const exactMatch = existingChapterMap.get(incomingChapter.slug);
    if (exactMatch) {
      chapterIdMap.set(incomingChapter.slug, exactMatch.id);
      reusedChapterIds.add(exactMatch.id);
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
      reusedChapterIds.add(reusable.id);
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
    reusedChapterIds.add(created.id);
  }

  for (const incomingChapter of bookData.chapters) {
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
  }

  await prisma.chapter.updateMany({
    where: {
      bookId: existingBook.id,
      id: { notIn: Array.from(reusedChapterIds) },
    },
    data: { isFreeDemo: false },
  });

  const existingQuestions = await prisma.question.findMany({
    where: { chapter: { bookId: existingBook.id } },
    select: { id: true, sourceId: true },
  });
  const existingQuestionMap = new Map(existingQuestions.map((question) => [question.sourceId, question.id]));
  const importedSourceIds = new Set<string>();

  const allTagNames = new Set<string>();
  for (const chapter of bookData.chapters) {
    for (const question of chapter.questions) {
      for (const tag of question.tags) allTagNames.add(tag);
    }
  }

  const tagNames = Array.from(allTagNames);
  const existingTags = await prisma.tag.findMany({
    where: { name: { in: tagNames } },
    select: { id: true, name: true },
  });
  const tagIdMap = new Map(existingTags.map((tag) => [tag.name, tag.id]));

  for (const tagName of tagNames) {
    if (tagIdMap.has(tagName)) continue;
    const createdTag = await prisma.tag.create({ data: { name: tagName } });
    tagIdMap.set(tagName, createdTag.id);
  }

  for (const chapter of bookData.chapters) {
    const chapterId = chapterIdMap.get(chapter.slug);
    if (!chapterId) continue;

    for (const question of chapter.questions) {
      importedSourceIds.add(question.sourceId);

      let questionId = existingQuestionMap.get(question.sourceId);

      if (questionId) {
        await prisma.question.update({
          where: { id: questionId },
          data: {
            questionText: question.questionText,
            explanation1: question.explanation1 ?? null,
            explanation2: question.explanation2 ?? null,
            difficulty: question.difficulty,
            chapterId,
          },
        });

        await prisma.option.deleteMany({ where: { questionId } });
        await prisma.questionTag.deleteMany({ where: { questionId } });
        await prisma.examHistory.deleteMany({ where: { questionId } });
      } else {
        const createdQuestion = await prisma.question.create({
          data: {
            sourceId: question.sourceId,
            questionText: question.questionText,
            explanation1: question.explanation1 ?? null,
            explanation2: question.explanation2 ?? null,
            difficulty: question.difficulty,
            chapterId,
          },
        });
        questionId = createdQuestion.id;
        existingQuestionMap.set(question.sourceId, createdQuestion.id);
      }

      await prisma.option.createMany({
        data: question.options.map((option) => ({
          key: option.key,
          text: option.text,
          isCorrect: option.isCorrect,
          questionId,
        })),
      });

      const questionTags = question.tags
        .map((tagName) => {
          const tagId = tagIdMap.get(tagName);
          return tagId ? { questionId: questionId!, tagId } : null;
        })
        .filter(Boolean) as Array<{ questionId: string; tagId: string }>;

      if (questionTags.length > 0) {
        await prisma.questionTag.createMany({
          data: questionTags,
          skipDuplicates: true,
        });
      }

      if (question.examHistory.length > 0) {
        await prisma.examHistory.createMany({
          data: question.examHistory.map((item) => ({
            examName: item.examName,
            year: item.year,
            session: item.session ?? null,
            questionId: questionId!,
          })),
        });
      }
    }
  }

  const sourceIdsToDelete = existingQuestions
    .filter((question) => !importedSourceIds.has(question.sourceId))
    .map((question) => question.id);

  if (sourceIdsToDelete.length > 0) {
    await prisma.question.deleteMany({
      where: { id: { in: sourceIdsToDelete } },
    });
  }

  const chapterIdsStillInUse = new Set(Array.from(chapterIdMap.values()));
  const obsoleteChapters = await prisma.chapter.findMany({
    where: {
      bookId: existingBook.id,
      id: { notIn: Array.from(chapterIdsStillInUse) },
    },
    select: {
      id: true,
      _count: { select: { questions: true, practiceSessions: true, testSessions: true, reports: true } },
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

  const finalChapters = await prisma.chapter.findMany({
    where: { bookId: existingBook.id },
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true, isFreeDemo: true, _count: { select: { questions: true } } },
  });

  return {
    book: existingBook.slug,
    chapters: finalChapters,
  };
}

async function main() {
  const slugs = process.argv.slice(2);
  const targets = slugs.length > 0 ? slugs : Array.from(TARGET_SLUGS);

  for (const slug of targets) {
    if (!TARGET_SLUGS.has(slug)) {
      throw new Error(`Refusing to update non-target book: ${slug}`);
    }
  }

  for (const slug of targets) {
    console.log(`Updating ${slug}...`);
    const result = await updateBook(slug);
    for (const chapter of result.chapters) {
      const suffix = chapter.isFreeDemo ? " [FREE]" : "";
      console.log(`  - ${chapter.slug}: ${chapter._count.questions} questions${suffix}`);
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
