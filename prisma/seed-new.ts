import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";

// ─── Prisma client ─────────────────────────────────────────────────────
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// ─── Types ─────────────────────────────────────────────────────────────
interface JsonOption {
  key: string;
  text: string;
  isCorrect: boolean;
}

interface JsonQuestion {
  sourceId: string;
  questionText: string;
  explanation1?: string | null;
  explanation2?: string | null;
  difficulty: string;
  options: JsonOption[];
  tags?: string[];
  examHistory?: { examName: string; year: number; session?: string | null }[];
}

interface JsonChapter {
  name: string;
  slug: string;
  sortOrder: number;
  isFreeDemo?: boolean;
  questions: JsonQuestion[];
}

interface JsonBook {
  name: string;
  slug: string;
  description?: string | null;
  coverColor: string;
  price?: number;
  subject: string;
  exam: string;
  chapters: JsonChapter[];
}

// ─── Config ────────────────────────────────────────────────────────────
const DATA_DIR = process.env.SEED_DATA_DIR || require("os").homedir() + "/McqsData/mcq_exports";

const BOOK_FILES = [
  // Dogar ECAT
  "dogar-ecat-chemistry/book.json",
  "dogar-ecat-english/book.json",
  "dogar-ecat-mathematics/book.json",
  "dogar-ecat-physics/book.json",
  // Dogar MDCAT
  "dogar-mdcat-biology/book.json",
  "dogar-mdcat-chemistry/book.json",
  "dogar-mdcat-computer-science/book.json",
  "dogar-mdcat-physics/book.json",
  // KIPS MDCAT
  "kips-mdcat-biology/book.json",
  "kips-mdcat-chemistry/book.json",
  "kips-mdcat-english/book.json",
  "kips-mdcat-physics/book.json",
  // OETP NET
  "oetp-net-chemistry/book.json",
  "oetp-net-english/book.json",
  "oetp-net-intelligence/book.json",
  "oetp-net-mathematics/book.json",
  "oetp-net-physics/book.json",
];

// ─── Helpers ───────────────────────────────────────────────────────────
function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ─── Main ──────────────────────────────────────────────────────────────
async function main() {
  console.log("🚀 Starting fast seed...\n");
  const startTime = Date.now();

  // ── Step 1: Clear existing content data ──
  console.log("Clearing existing data...");
  // Delete in order of dependencies (children first)
  await prisma.examHistory.deleteMany();
  await prisma.questionTag.deleteMany();
  await prisma.testAnswer.deleteMany();
  await prisma.userAttempt.deleteMany();
  await prisma.testSession.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.userBookAccess.deleteMany();
  await prisma.book.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.practiceSession.deleteMany();
  await prisma.bookmark.deleteMany();
  console.log("  Done.\n");

  // ── Step 2: Load all books from JSON ──
  console.log("Loading books from JSON...");
  const books: JsonBook[] = [];
  for (const file of BOOK_FILES) {
    const filePath = path.join(DATA_DIR, file);
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      books.push(data);
      console.log(`  ✓ ${data.name} (${data.chapters.length} chapters)`);
    } else {
      console.log(`  ✗ Not found: ${file}`);
    }
  }
  console.log();

  // ── Step 3: Create Exams ──
  console.log("Creating exams...");
  const examNames = [...new Set(books.map((b) => b.exam))];
  const examMap = new Map<string, string>();
  for (const name of examNames) {
    const exam = await prisma.exam.create({
      data: { name, slug: slugify(name) },
    });
    examMap.set(name, exam.id);
  }
  console.log(`  ${examNames.length} exams created.\n`);

  // ── Step 4: Create Subjects ──
  console.log("Creating subjects...");
  const subjectKey = (b: JsonBook) => `${b.exam}:${b.subject}`;
  const subjectPairs = [...new Map(books.map((b) => [subjectKey(b), b])).keys()];
  const subjectMap = new Map<string, string>();
  for (const key of subjectPairs) {
    const [examName, subjectName] = key.split(":");
    const subject = await prisma.subject.create({
      data: {
        name: subjectName,
        slug: slugify(subjectName),
        examId: examMap.get(examName)!,
      },
    });
    subjectMap.set(key, subject.id);
  }
  console.log(`  ${subjectPairs.length} subjects created.\n`);

  // ── Step 5: Create Books ──
  console.log("Creating books...");
  const bookMap = new Map<string, string>();
  for (const b of books) {
    const book = await prisma.book.create({
      data: {
        name: b.name,
        slug: b.slug || slugify(b.name),
        description: b.description,
        coverColor: b.coverColor || "#1152d4",
        price: b.price || 0,
        subjectId: subjectMap.get(subjectKey(b))!,
      },
    });
    bookMap.set(b.slug, book.id);
  }
  console.log(`  ${books.length} books created.\n`);

  // ── Step 6: Prepare flat arrays for bulk insert ──
  console.log("Preparing data for bulk insert...");
  const allTags = new Set<string>();
  const allChapterRows: {
    id: string;
    name: string;
    slug: string;
    sortOrder: number;
    isFreeDemo: boolean;
    bookId: string;
  }[] = [];
  const allQuestionRows: {
    id: string;
    sourceId: string;
    questionText: string;
    explanation1: string | null;
    explanation2: string | null;
    difficulty: string;
    chapterId: string;
  }[] = [];
  const allOptionRows: {
    id: string;
    key: string;
    text: string;
    isCorrect: boolean;
    questionId: string;
  }[] = [];
  const pendingTags: { questionId: string; tagName: string }[] = [];
  const pendingExamHistory: {
    examName: string;
    year: number;
    session: string | null;
    questionId: string;
  }[] = [];

  for (const b of books) {
    const bookId = bookMap.get(b.slug)!;

    for (const ch of b.chapters) {
      const chapterId = crypto.randomUUID();

      allChapterRows.push({
        id: chapterId,
        name: ch.name,
        slug: ch.slug || slugify(ch.name),
        sortOrder: ch.sortOrder || 1,
        isFreeDemo: ch.isFreeDemo || false,
        bookId,
      });

      for (const q of ch.questions) {
        const qId = crypto.randomUUID();
        const sourceId = q.sourceId || `Q_${crypto.randomUUID().slice(0, 8)}`;

        allQuestionRows.push({
          id: qId,
          sourceId,
          questionText: q.questionText,
          explanation1: q.explanation1 || null,
          explanation2: q.explanation2 || null,
          difficulty: (q.difficulty || "MEDIUM").toUpperCase(),
          chapterId,
        });

        for (const opt of q.options) {
          allOptionRows.push({
            id: crypto.randomUUID(),
            key: opt.key,
            text: opt.text,
            isCorrect: opt.isCorrect || false,
            questionId: qId,
          });
        }

        for (const tag of q.tags || []) {
          if (tag) {
            allTags.add(tag);
            pendingTags.push({ questionId: qId, tagName: tag });
          }
        }

        for (const eh of q.examHistory || []) {
          if (eh.examName && eh.year) {
            pendingExamHistory.push({
              examName: eh.examName,
              year: eh.year,
              session: eh.session || null,
              questionId: qId,
            });
          }
        }
      }
    }
  }

  console.log(`  ${allChapterRows.length} chapters`);
  console.log(`  ${allQuestionRows.length} questions`);
  console.log(`  ${allOptionRows.length} options`);
  console.log(`  ${allTags.size} unique tags\n`);

  // ── Step 7: Bulk insert chapters ──
  console.log("Inserting chapters...");
  const CH_BATCH = 100;
  for (let i = 0; i < allChapterRows.length; i += CH_BATCH) {
    await prisma.chapter.createMany({
      data: allChapterRows.slice(i, i + CH_BATCH),
    });
    process.stdout.write(`\r  ${Math.min(i + CH_BATCH, allChapterRows.length)} / ${allChapterRows.length}`);
  }
  console.log("\n");

  // ── Step 8: Bulk insert questions ──
  console.log("Inserting questions...");
  const Q_BATCH = 500;
  for (let i = 0; i < allQuestionRows.length; i += Q_BATCH) {
    await prisma.question.createMany({
      data: allQuestionRows.slice(i, i + Q_BATCH),
    });
    process.stdout.write(`\r  ${Math.min(i + Q_BATCH, allQuestionRows.length)} / ${allQuestionRows.length}`);
  }
  console.log("\n");

  // ── Step 8: Bulk insert options ──
  console.log("Inserting options...");
  const O_BATCH = 1000;
  for (let i = 0; i < allOptionRows.length; i += O_BATCH) {
    await prisma.option.createMany({
      data: allOptionRows.slice(i, i + O_BATCH),
    });
    process.stdout.write(`\r  ${Math.min(i + O_BATCH, allOptionRows.length)} / ${allOptionRows.length}`);
  }
  console.log("\n");

  // ── Step 9: Create tags ──
  if (allTags.size > 0) {
    console.log("Creating tags...");
    const tagBatch = [...allTags].map((name) => ({ name }));
    await prisma.tag.createMany({ data: tagBatch, skipDuplicates: true });
    const tagRows = await prisma.tag.findMany();
    const tagMap = new Map(tagRows.map((t) => [t.name, t.id]));

    console.log("Linking question tags...");
    const qtData = pendingTags
      .map((t) => ({ questionId: t.questionId, tagId: tagMap.get(t.tagName) }))
      .filter((t): t is { questionId: string; tagId: string } => !!t.tagId);

    // Deduplicate
    const qtUnique = [...new Map(qtData.map((t) => [`${t.questionId}:${t.tagId}`, t])).values()];

    const QT_BATCH = 500;
    for (let i = 0; i < qtUnique.length; i += QT_BATCH) {
      await prisma.questionTag.createMany({
        data: qtUnique.slice(i, i + QT_BATCH),
        skipDuplicates: true,
      });
    }
    console.log(`  ${qtUnique.length} links created.\n`);
  }

  // ── Step 10: Create exam history ──
  if (pendingExamHistory.length > 0) {
    console.log("Creating exam history...");
    const EH_BATCH = 500;
    for (let i = 0; i < pendingExamHistory.length; i += EH_BATCH) {
      await prisma.examHistory.createMany({
        data: pendingExamHistory.slice(i, i + EH_BATCH),
      });
    }
    console.log(`  ${pendingExamHistory.length} entries created.\n`);
  }

  // ── Summary ──
  const counts = {
    exams: await prisma.exam.count(),
    subjects: await prisma.subject.count(),
    books: await prisma.book.count(),
    chapters: await prisma.chapter.count(),
    questions: await prisma.question.count(),
    options: await prisma.option.count(),
    tags: await prisma.tag.count(),
  };

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log("📊 Final counts:");
  for (const [key, val] of Object.entries(counts)) {
    console.log(`  ${key}: ${val.toLocaleString()}`);
  }
  console.log(`\n✅ Seed complete in ${elapsed}s!`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());