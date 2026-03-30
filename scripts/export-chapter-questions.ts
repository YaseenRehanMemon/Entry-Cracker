import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as fs from "fs";
import * as path from "path";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Finding Chapter 3 (Motion and Force) from KIPS FUNG Physics...");

  const book = await prisma.book.findUnique({
    where: { slug: "kips-fung-physics" },
    select: { id: true, name: true },
  });

  if (!book) {
    console.error("Book 'kips-fung-physics' not found!");
    process.exit(1);
  }

  console.log(`Found book: ${book.name} (${book.id})`);

  const chapter = await prisma.chapter.findFirst({
    where: {
      bookId: book.id,
      slug: "ch_03_motion_force",
    },
    select: { id: true, name: true, slug: true },
  });

  if (!chapter) {
    console.error("Chapter 3 (ch_03_motion_force) not found!");
    process.exit(1);
  }

  console.log(`Found chapter: ${chapter.name} (${chapter.id})`);

  console.log("Exporting questions...");

  const questions = await prisma.question.findMany({
    where: { chapterId: chapter.id },
    orderBy: { sourceId: "asc" },
    select: {
      id: true,
      sourceId: true,
      questionText: true,
      explanation1: true,
      explanation2: true,
      difficulty: true,
      options: {
        orderBy: { key: "asc" },
        select: {
          id: true,
          key: true,
          text: true,
          isCorrect: true,
        },
      },
    },
  });

  console.log(`Found ${questions.length} questions`);

  const exportData = {
    exportedAt: new Date().toISOString(),
    book: {
      id: book.id,
      name: book.name,
      slug: "kips-fung-physics",
    },
    chapter: {
      id: chapter.id,
      name: chapter.name,
      slug: chapter.slug,
    },
    questions: questions.map((q) => ({
      id: q.id,
      sourceId: q.sourceId,
      questionText: q.questionText,
      explanation1: q.explanation1,
      explanation2: q.explanation2,
      difficulty: q.difficulty,
      correctOption: q.options.find((o) => o.isCorrect)?.key ?? null,
      options: q.options.map((o) => ({
        key: o.key,
        text: o.text,
        isCorrect: o.isCorrect,
      })),
    })),
  };

  const outputPath = path.join(process.cwd(), "scripts", "chapter3_questions.json");
  fs.writeFileSync(outputPath, JSON.stringify(exportData, null, 2));

  console.log(`\nExported ${questions.length} questions to:`);
  console.log(outputPath);
}

main()
  .catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());