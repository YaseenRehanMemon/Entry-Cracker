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
}

interface JsonExamHistoryObj {
  exam_name: string;
  year: number;
  session: string | null;
}

interface JsonQuestion {
  id: string;
  question_text: string;
  options: JsonOption[];
  correct_option: string | null;
  explanation_1: string;
  explanation_2: string;
  difficulty: string;
  tags: string[];
  exam_history: (JsonExamHistoryObj | string)[];
}

interface JsonChapter {
  exam: string;
  subject: string;
  book: string;
  chapter: string;
  questions: JsonQuestion[];
}

interface DataSource {
  dir: string;
  exam: string;
  subject: string;
  book: string;
  coverColor: string;
}

// ─── Config ────────────────────────────────────────────────────────────
const BASE = process.env.SEED_DATA_DIR;
if (!BASE) {
  throw new Error("SEED_DATA_DIR environment variable is required to run the seed script.");
}

const DATA_SOURCES: DataSource[] = [
  // KIPS MDCAT (4 subjects)
  { dir: `${BASE}/kips_mdcat_biology_json/final_json`, exam: "MDCAT", subject: "Biology", book: "KIPS MDCAT Biology", coverColor: "#10B981" },
  { dir: `${BASE}/kips_mdcat_chemistry/final_json`, exam: "MDCAT", subject: "Chemistry", book: "KIPS MDCAT Chemistry", coverColor: "#EF4444" },
  { dir: `${BASE}/kips_mdcat_physics/final_json`, exam: "MDCAT", subject: "Physics", book: "KIPS MDCAT Physics", coverColor: "#F59E0B" },
  { dir: `${BASE}/kips_mdcat_english/final_json`, exam: "MDCAT", subject: "English", book: "KIPS MDCAT English", coverColor: "#3B82F6" },
  // Dogar ECAT (4 subjects)
  { dir: `${BASE}/dogar_ecat/chemistry/final_json`, exam: "ECAT", subject: "Chemistry", book: "Dogar ECAT Chemistry", coverColor: "#EF4444" },
  { dir: `${BASE}/dogar_ecat/english/final_json`, exam: "ECAT", subject: "English", book: "Dogar ECAT English", coverColor: "#3B82F6" },
  { dir: `${BASE}/dogar_ecat/math/final_json`, exam: "ECAT", subject: "Mathematics", book: "Dogar ECAT Mathematics", coverColor: "#F97316" },
  { dir: `${BASE}/dogar_ecat/physics/final_json`, exam: "ECAT", subject: "Physics", book: "Dogar ECAT Physics", coverColor: "#F59E0B" },
  // Dogar MDCAT (4 subjects)
  { dir: `${BASE}/dogar_mdcat/biology/final_json`, exam: "MDCAT", subject: "Biology", book: "Dogar MDCAT Biology", coverColor: "#10B981" },
  { dir: `${BASE}/dogar_mdcat/chemistry/final_json`, exam: "MDCAT", subject: "Chemistry", book: "Dogar MDCAT Chemistry", coverColor: "#EF4444" },
  { dir: `${BASE}/dogar_mdcat/computer/final_json`, exam: "MDCAT", subject: "Computer Science", book: "Dogar MDCAT Computer Science", coverColor: "#0891B2" },
  { dir: `${BASE}/dogar_mdcat/physics/final_json`, exam: "MDCAT", subject: "Physics", book: "Dogar MDCAT Physics", coverColor: "#F59E0B" },
  // OETP NET Engineering (5 subjects)
  { dir: `${BASE}/oetp_net_engineering/chemistry/final_json`, exam: "NET", subject: "Chemistry", book: "OETP NET Chemistry", coverColor: "#EF4444" },
  { dir: `${BASE}/oetp_net_engineering/english/final_json`, exam: "NET", subject: "English", book: "OETP NET English", coverColor: "#3B82F6" },
  { dir: `${BASE}/oetp_net_engineering/intelligence/final_json`, exam: "NET", subject: "Intelligence", book: "OETP NET Intelligence", coverColor: "#D97706" },
  { dir: `${BASE}/oetp_net_engineering/math/final_json`, exam: "NET", subject: "Mathematics", book: "OETP NET Mathematics", coverColor: "#F97316" },
  { dir: `${BASE}/oetp_net_engineering/physics/final_json`, exam: "NET", subject: "Physics", book: "OETP NET Physics", coverColor: "#F59E0B" },
];

// ─── Helpers ───────────────────────────────────────────────────────────
function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseExamHistory(
  entry: JsonExamHistoryObj | string
): { examName: string; year: number; session: string | null } | null {
  if (typeof entry === "object" && entry !== null && "exam_name" in entry) {
    return { examName: entry.exam_name, year: entry.year, session: entry.session ?? null };
  }
  if (typeof entry === "string") {
    // Format: "MDCAT 2012", "NMDCAT 2020", "ECAT 2015"
    const match = entry.match(/^(.+?)\s+(\d{4})$/);
    if (match) {
      return { examName: match[1].trim(), year: parseInt(match[2]), session: null };
    }
  }
  return null;
}

const OPTION_KEYS = ["A", "B", "C", "D", "E", "F"];

function normalizeOptions(
  options: JsonOption[] | Record<string, string>
): JsonOption[] {
  let arr: JsonOption[];
  if (Array.isArray(options)) {
    arr = options;
  } else {
    // Dict format: {"A": "text", "B": "text", ...}
    arr = Object.entries(options)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, text]) => ({ key, text }));
  }
  // Always assign sequential keys to avoid duplicates
  // Handle malformed options (e.g. key_text instead of text)
  return arr.map((opt, i) => ({
    key: OPTION_KEYS[i] || `K${i}`,
    text: opt.text || (opt as any).key_text || "",
  }));
}

function readChapterFiles(dir: string): { filename: string; data: JsonChapter }[] {
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("all_"))
    .sort();

  return files.map((f) => {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f), "utf-8"));
    // Normalize options format and remap correct_option
    raw.questions = raw.questions.map((q: any) => {
      const origOptions: { key: string; text: string }[] = Array.isArray(q.options)
        ? q.options
        : Object.entries(q.options as Record<string, string>)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, text]) => ({ key, text }));
      const normalizedOptions = normalizeOptions(q.options);
      // Remap correct_option: find index of first original option with matching key
      let newCorrectOption = q.correct_option;
      if (q.correct_option) {
        const origIdx = origOptions.findIndex((o) => o.key === q.correct_option);
        if (origIdx >= 0) {
          newCorrectOption = normalizedOptions[origIdx]?.key ?? q.correct_option;
        }
      }
      return { ...q, options: normalizedOptions, correct_option: newCorrectOption };
    });
    return { filename: f.replace(".json", ""), data: raw };
  });
}

// ─── Main ──────────────────────────────────────────────────────────────
async function main() {
  console.log("🌱 Starting seed...\n");

  // ── Step 1: Clear existing content data (preserve users) ──
  console.log("Clearing existing content data...");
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
  console.log("  Done.\n");

  // ── Step 2: Create Exams ──
  console.log("Creating exams...");
  const examMap = new Map<string, string>();
  const examNames = [...new Set(DATA_SOURCES.map((s) => s.exam))];
  for (const name of examNames) {
    const exam = await prisma.exam.create({
      data: { name, slug: slugify(name) },
    });
    examMap.set(name, exam.id);
    console.log(`  ${name} → ${exam.id}`);
  }
  console.log();

  // ── Step 3: Create Subjects (unique per exam) ──
  console.log("Creating subjects...");
  const subjectMap = new Map<string, string>(); // "exam:subject" → id
  const subjectPairs = [
    ...new Set(DATA_SOURCES.map((s) => `${s.exam}:${s.subject}`)),
  ];
  for (const pair of subjectPairs) {
    const [examName, subjectName] = pair.split(":");
    const subject = await prisma.subject.create({
      data: {
        name: subjectName,
        slug: slugify(subjectName),
        examId: examMap.get(examName)!,
      },
    });
    subjectMap.set(pair, subject.id);
    console.log(`  ${examName} → ${subjectName} → ${subject.id}`);
  }
  console.log();

  // ── Step 4: Create Books ──
  console.log("Creating books...");
  const bookMap = new Map<string, string>(); // book name → id
  for (const source of DATA_SOURCES) {
    const book = await prisma.book.create({
      data: {
        name: source.book,
        slug: slugify(source.book),
        coverColor: source.coverColor,
        subjectId: subjectMap.get(`${source.exam}:${source.subject}`)!,
      },
    });
    bookMap.set(source.book, book.id);
    console.log(`  ${source.book} → ${book.id}`);
  }
  console.log();

  // ── Step 5: Read all JSON, prepare flat arrays, bulk-insert ──
  const allTagNames = new Set<string>();
  const pendingQuestionTags: { sourceId: string; tagName: string }[] = [];
  const pendingExamHistory: {
    examName: string;
    year: number;
    session: string | null;
    sourceId: string;
  }[] = [];
  const warnings: string[] = [];

  // Flat arrays for createMany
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

  let totalChapters = 0;
  const usedSourceIds = new Set<string>();

  for (const source of DATA_SOURCES) {
    console.log(`Processing: ${source.book}`);
    const bookId = bookMap.get(source.book)!;
    const chapterFiles = readChapterFiles(source.dir);
    console.log(`  ${chapterFiles.length} chapters found`);

    const usedSlugs = new Set<string>();

    for (let i = 0; i < chapterFiles.length; i++) {
      const { filename, data: ch } = chapterFiles[i];

      let chapterSlug = slugify(filename);
      if (usedSlugs.has(chapterSlug)) {
        chapterSlug = `${chapterSlug}-${i + 1}`;
      }
      usedSlugs.add(chapterSlug);

      const chapter = await prisma.chapter.create({
        data: {
          name: ch.chapter,
          slug: chapterSlug,
          sortOrder: i + 1,
          bookId,
        },
      });
      totalChapters++;

      for (const q of ch.questions) {
        const qId = crypto.randomUUID();

        const validKeys = q.options.map((o) => o.key);
        const hasValidCorrect =
          q.correct_option !== null && validKeys.includes(q.correct_option);

        if (!hasValidCorrect && q.correct_option !== null) {
          warnings.push(
            `${q.id}: correct_option "${q.correct_option}" not in options [${validKeys.join(",")}]`
          );
        }
        if (q.correct_option === null) {
          warnings.push(`${q.id}: correct_option is null`);
        }

        // Deduplicate sourceId — append chapter slug if collision
        let sourceId = q.id;
        if (usedSourceIds.has(sourceId)) {
          sourceId = `${sourceId}_${chapterSlug}`;
        }
        if (usedSourceIds.has(sourceId)) {
          sourceId = `${q.id}_${crypto.randomUUID().slice(0, 8)}`;
        }
        usedSourceIds.add(sourceId);

        allQuestionRows.push({
          id: qId,
          sourceId,
          questionText: q.question_text,
          explanation1: q.explanation_1 || null,
          explanation2: q.explanation_2 || null,
          difficulty: (q.difficulty || "medium").toUpperCase(),
          chapterId: chapter.id,
        });

        for (const opt of q.options) {
          allOptionRows.push({
            id: crypto.randomUUID(),
            key: opt.key,
            text: opt.text,
            isCorrect: hasValidCorrect ? q.correct_option === opt.key : false,
            questionId: qId,
          });
        }

        for (const tag of q.tags ?? []) {
          if (tag) {
            allTagNames.add(tag);
            pendingQuestionTags.push({ sourceId, tagName: tag });
          }
        }

        for (const eh of q.exam_history ?? []) {
          const parsed = parseExamHistory(eh);
          if (parsed) {
            pendingExamHistory.push({ ...parsed, sourceId });
          }
        }
      }
    }
    console.log(`  Done.`);
  }

  console.log(
    `\nPrepared: ${totalChapters} chapters, ${allQuestionRows.length} questions, ${allOptionRows.length} options`
  );

  // Bulk-insert questions in batches
  const Q_BATCH = 500;
  console.log(`\nInserting ${allQuestionRows.length} questions...`);
  for (let i = 0; i < allQuestionRows.length; i += Q_BATCH) {
    await prisma.question.createMany({
      data: allQuestionRows.slice(i, i + Q_BATCH),
    });
    process.stdout.write(
      `\r  ${Math.min(i + Q_BATCH, allQuestionRows.length)} / ${allQuestionRows.length}`
    );
  }
  console.log("  Done.");

  // Bulk-insert options in batches
  const O_BATCH = 1000;
  console.log(`Inserting ${allOptionRows.length} options...`);
  for (let i = 0; i < allOptionRows.length; i += O_BATCH) {
    await prisma.option.createMany({
      data: allOptionRows.slice(i, i + O_BATCH),
    });
    process.stdout.write(
      `\r  ${Math.min(i + O_BATCH, allOptionRows.length)} / ${allOptionRows.length}`
    );
  }
  console.log("  Done.\n");

  // Build sourceId → dbId map from pre-generated IDs
  const questionMap = new Map(allQuestionRows.map((q) => [q.sourceId, q.id]));

  // ── Step 6: Create Tags ──
  console.log(`Creating ${allTagNames.size} tags...`);
  const tagBatch = [...allTagNames].map((name) => ({ name }));
  const TAG_BATCH = 500;
  for (let i = 0; i < tagBatch.length; i += TAG_BATCH) {
    await prisma.tag.createMany({
      data: tagBatch.slice(i, i + TAG_BATCH),
      skipDuplicates: true,
    });
  }
  const allTags = await prisma.tag.findMany();
  const tagMap = new Map(allTags.map((t) => [t.name, t.id]));
  console.log(`  ${allTags.length} tags created.\n`);

  // ── Step 7: Create QuestionTags ──
  console.log(`Linking ${pendingQuestionTags.length} question-tag pairs...`);
  const questionTagData = pendingQuestionTags
    .map((qt) => {
      const questionId = questionMap.get(qt.sourceId);
      const tagId = tagMap.get(qt.tagName);
      if (!questionId || !tagId) return null;
      return { questionId, tagId };
    })
    .filter(Boolean) as { questionId: string; tagId: string }[];

  // Deduplicate
  const qtSet = new Set(
    questionTagData.map((qt) => `${qt.questionId}:${qt.tagId}`)
  );
  const uniqueQT = [...qtSet].map((key) => {
    const [questionId, tagId] = key.split(":");
    return { questionId, tagId };
  });

  const QT_BATCH = 500;
  for (let i = 0; i < uniqueQT.length; i += QT_BATCH) {
    await prisma.questionTag.createMany({
      data: uniqueQT.slice(i, i + QT_BATCH),
      skipDuplicates: true,
    });
  }
  console.log(`  ${uniqueQT.length} links created.\n`);

  // ── Step 8: Create ExamHistory ──
  console.log(`Creating ${pendingExamHistory.length} exam history entries...`);
  const examHistoryData = pendingExamHistory
    .map((eh) => {
      const questionId = questionMap.get(eh.sourceId);
      if (!questionId) return null;
      return {
        examName: eh.examName,
        year: eh.year,
        session: eh.session,
        questionId,
      };
    })
    .filter(Boolean) as {
    examName: string;
    year: number;
    session: string | null;
    questionId: string;
  }[];

  const EH_BATCH = 500;
  for (let i = 0; i < examHistoryData.length; i += EH_BATCH) {
    await prisma.examHistory.createMany({
      data: examHistoryData.slice(i, i + EH_BATCH),
    });
  }
  console.log(`  ${examHistoryData.length} entries created.\n`);

  // ── Warnings ──
  if (warnings.length > 0) {
    console.log(`⚠️  ${warnings.length} warnings:`);
    for (const w of warnings.slice(0, 20)) {
      console.log(`  - ${w}`);
    }
    if (warnings.length > 20) {
      console.log(`  ... and ${warnings.length - 20} more`);
    }
    console.log();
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
    questionTags: await prisma.questionTag.count(),
    examHistory: await prisma.examHistory.count(),
  };

  console.log("📊 Final counts:");
  for (const [key, val] of Object.entries(counts)) {
    console.log(`  ${key}: ${val.toLocaleString()}`);
  }
  console.log("\n🎉 Seed complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
