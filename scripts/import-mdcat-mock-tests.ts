import "dotenv/config";
import { readFileSync } from "fs";
import { prisma } from "../lib/db";

const MOCK_DIR = process.argv[2] || "/home/yaseen/projects/ParhakoMdcatTest/output";

let cuidCounter = 0;
function cuid(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  cuidCounter++;
  return `c${timestamp}${random}${cuidCounter.toString(36)}`;
}

interface JsonOption {
  text: string;
  is_correct: boolean;
  display_order: number;
}

interface JsonQuestion {
  id: number;
  question: string;
  explanation: string;
  difficulty: string;
  chapter: string;
  topic: string;
  options: JsonOption[];
}

interface SubjectGroup {
  subject: string;
  questions: JsonQuestion[];
}

interface MockTestJson {
  test_id: number;
  test_name: string;
  description: string;
  duration: number;
  field: string;
  university: string;
  subject_groups: SubjectGroup[];
}

const MOCK_CONFIGS = [
  {
    file: "MDCAT_2.json",
    name: "MCQ360 MDCAT Grand Mock Test 2 — The Apprentice's Gambit",
    slug: "mcq360-mdcat-grand-mock-2-apprentices-gambit",
    coverColor: "#7C3AED",
    sortBase: 1,
  },
  {
    file: "MDCAT_3_Challenging.json",
    name: "MCQ360 MDCAT Grand Mock Test 3 — The Challenger's Crucible",
    slug: "mcq360-mdcat-grand-mock-3-challengers-crucible",
    coverColor: "#DC2626",
    sortBase: 2,
  },
  {
    file: "MDCAT_4.json",
    name: "MCQ360 MDCAT Grand Mock Test 4 — The Conqueror's Gauntlet",
    slug: "mcq360-mdcat-grand-mock-4-conquerors-gauntlet",
    coverColor: "#2563EB",
    sortBase: 3,
  },
  {
    file: "MDCAT_5.json",
    name: "MCQ360 MDCAT Grand Mock Test 5 — The Champion's Finale",
    slug: "mcq360-mdcat-grand-mock-5-champions-finale",
    coverColor: "#D97706",
    sortBase: 4,
  },
];

const OPTION_KEYS = ["A", "B", "C", "D", "E", "F"];

function normalizeDifficulty(d: string): string {
  const map: Record<string, string> = {
    easy: "EASY",
    medium: "MEDIUM",
    moderate: "MEDIUM",
    intermediate: "MEDIUM",
    hard: "HARD",
    difficult: "HARD",
    basic: "EASY",
  };
  return map[d.toLowerCase().trim()] || "MEDIUM";
}

async function main() {
  console.log("Importing MCQ360 MDCAT Grand Mock Tests...\n");

  const exam = await prisma.exam.upsert({
    where: { slug: "mdcat" },
    create: { id: cuid(), name: "MDCAT", slug: "mdcat" },
    update: {},
  });
  console.log(`Exam: ${exam.name} (${exam.id})`);

  const subject = await prisma.subject.upsert({
    where: { slug_examId: { slug: "mdcat-full-length-mocks", examId: exam.id } },
    create: {
      id: cuid(),
      name: "Mock Tests",
      slug: "mdcat-mock-tests",
      examId: exam.id,
    },
    update: {},
  });
  console.log(`Subject: ${subject.name} (${subject.id})`);

  for (const cfg of MOCK_CONFIGS) {
    const filePath = `${MOCK_DIR}/${cfg.file}`;
    console.log(`\n====== ${cfg.name} ======`);

    const raw = JSON.parse(readFileSync(filePath, "utf-8")) as MockTestJson;

    const book = await prisma.book.upsert({
      where: { slug: cfg.slug },
      create: {
        id: cuid(),
        name: cfg.name,
        slug: cfg.slug,
        description: raw.description,
        coverColor: cfg.coverColor,
        price: 499,
        subjectId: subject.id,
      },
      update: {
        name: cfg.name,
        description: raw.description,
        coverColor: cfg.coverColor,
        price: 499,
      },
    });
    console.log(`  Book: ${book.name} (price: 499)`);

    const existingChapters = await prisma.chapter.findMany({
      where: { bookId: book.id },
      select: { id: true, slug: true },
    });
    const existingChapterSlugs = new Set(existingChapters.map((c) => c.slug));

    let chapterIdx = 0;
    for (const sg of raw.subject_groups) {
      chapterIdx++;
      const subjectName = sg.subject;
      const chapterSlug = `${cfg.slug}-${subjectName.toLowerCase().replace(/\s+/g, "-")}`;

      let chapter;
      if (existingChapterSlugs.has(chapterSlug)) {
        chapter = existingChapters.find((c) => c.slug === chapterSlug)!;
        await prisma.chapter.update({
          where: { id: chapter.id },
          data: { name: subjectName, sortOrder: chapterIdx },
        });
        await prisma.question.deleteMany({ where: { chapterId: chapter.id } });
        console.log(`  Replacing chapter: ${subjectName}`);
      } else {
        chapter = await prisma.chapter.create({
          data: {
            id: cuid(),
            name: subjectName,
            slug: chapterSlug,
            sortOrder: chapterIdx,
            bookId: book.id,
          },
        });
        console.log(`  Creating chapter: ${subjectName}`);
      }

      const questionsData: Array<{
        sourceId: string;
        questionText: string;
        explanation: string;
        difficulty: string;
        options: Array<{ key: string; text: string; isCorrect: boolean }>;
      }> = [];

      for (const q of sg.questions) {
        const options = q.options
          .sort((a, b) => a.display_order - b.display_order)
          .map((opt, i) => ({
            key: OPTION_KEYS[i] || `K${i}`,
            text: opt.text,
            isCorrect: opt.is_correct,
          }));

        questionsData.push({
          sourceId: `mock-${raw.test_id}-${q.id}`,
          questionText: q.question,
          explanation: q.explanation,
          difficulty: normalizeDifficulty(q.difficulty),
          options,
        });
      }

      const questionRows = questionsData.map((qd) => ({
        id: cuid(),
        sourceId: qd.sourceId,
        questionText: qd.questionText,
        explanation1: qd.explanation,
        explanation2: null as string | null,
        difficulty: qd.difficulty,
        chapterId: chapter.id,
      }));

      const optionRows = questionsData.flatMap((qd, qi) => {
        const questionId = questionRows[qi].id;
        return qd.options.map((opt) => ({
          id: cuid(),
          key: opt.key,
          text: opt.text,
          isCorrect: opt.isCorrect,
          questionId,
        }));
      });

      await prisma.question.createMany({ data: questionRows });
      await prisma.option.createMany({ data: optionRows });

      console.log(`    ${questionsData.length} questions imported`);
    }

    const totalForBook = await prisma.question.count({
      where: { chapter: { bookId: book.id } },
    });
    console.log(`  Total: ${totalForBook} questions`);
  }

  const totals = {
    books: await prisma.book.count({ where: { subjectId: subject.id } }),
    chapters: await prisma.chapter.count({ where: { book: { subjectId: subject.id } } }),
    questions: await prisma.question.count({ where: { chapter: { book: { subjectId: subject.id } } } }),
  };

  console.log(`\n========================================`);
  console.log(`✅ Import complete!`);
  console.log(`========================================`);
  console.log(`  Books: ${totals.books}`);
  console.log(`  Chapters: ${totals.chapters}`);
  console.log(`  Questions: ${totals.questions}`);
  console.log(`  Price per book: Rs. 499`);
}

main()
  .catch((e) => {
    console.error("❌ Failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
