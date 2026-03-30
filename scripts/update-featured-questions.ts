import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as fs from "fs";
import * as path from "path";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Featured question IDs and their order
const FEATURED_QUESTIONS = [
  { id: "cmnafwtsh5tluxdff70", order: 1 },  // Score 8.7
  { id: "cmnafwtshsi06vi0j7h", order: 2 },  // Score 8.5
  { id: "cmnafwtsh99ia549s56", order: 3 },  // Score 8.4
  { id: "cmnafwtshmazylu325f", order: 4 },  // Score 8.4
  { id: "cmnafwtshjpmt94fx5q", order: 5 },  // Score 8.4
];

async function main() {
  console.log("=" .repeat(60));
  console.log("Updating Featured Questions in Database");
  console.log("=" .repeat(60));

  // 1. Update featured_order for selected questions
  console.log("\n1. Setting featured_order for top 5 questions...");
  
  for (const q of FEATURED_QUESTIONS) {
    const result = await prisma.question.update({
      where: { id: q.id },
      data: { featuredOrder: q.order },
      select: { id: true, sourceId: true, featuredOrder: true },
    });
    console.log(`   Updated: ${result.sourceId} -> featuredOrder: ${result.featuredOrder}`);
  }

  // 2. Set isFreeDemo=true for Chapter 3
  console.log("\n2. Setting isFreeDemo=true for Chapter 3...");
  
  const chapter = await prisma.chapter.findFirst({
    where: { slug: "ch_03_motion_force" },
    select: { id: true, name: true, isFreeDemo: true },
  });

  if (!chapter) {
    console.error("   ERROR: Chapter 3 not found!");
    process.exit(1);
  }

  const updatedChapter = await prisma.chapter.update({
    where: { id: chapter.id },
    data: { isFreeDemo: true },
    select: { id: true, name: true, isFreeDemo: true },
  });

  console.log(`   Updated: ${updatedChapter.name}`);
  console.log(`   isFreeDemo: ${updatedChapter.isFreeDemo}`);

  // 3. Verify the update
  console.log("\n3. Verifying featured questions...");
  
  const featuredQuestions = await prisma.question.findMany({
    where: {
      id: { in: FEATURED_QUESTIONS.map(q => q.id) },
    },
    orderBy: { featuredOrder: "asc" },
    select: {
      id: true,
      sourceId: true,
      featuredOrder: true,
      questionText: true,
    },
  });

  console.log("\n   Featured Questions:");
  for (const q of featuredQuestions) {
    const preview = q.questionText.substring(0, 60) + "...";
    console.log(`   ${q.featuredOrder}. ${q.sourceId}`);
    console.log(`      Preview: ${preview}`);
  }

  console.log("\n" + "=" .repeat(60));
  console.log("Database Update Complete!");
  console.log("=" .repeat(60));
}

main()
  .catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());