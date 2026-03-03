/**
 * Regenerate book.json from chapter JSON files
 *
 * Usage: npx tsx scripts/rebuild-books.ts
 */

import "dotenv/config";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "fs";
import { join } from "path";

const EXPORT_DIR = process.env.EXPORT_DIR || "/home/yaseen/McqsData/mcq_exports";

const BOOKS = [
  { slug: "dogar-ecat-mathematics", exam: "ECAT", subject: "Mathematics", prefix: "math" },
  { slug: "dogar-ecat-physics", exam: "ECAT", subject: "Physics", prefix: "phy" },
  { slug: "dogar-ecat-chemistry", exam: "ECAT", subject: "Chemistry", prefix: "chem" },
];

function rebuildBook(book: typeof BOOKS[0]) {
  const bookDir = join(EXPORT_DIR, book.slug);
  const chapterFiles = readdirSync(bookDir)
    .filter(f => f.startsWith(`${book.prefix}-ch`) && f.endsWith(".json"))
    .sort((a, b) => {
      const aNum = parseInt(a.match(/\d+/)?.[0] || "0");
      const bNum = parseInt(b.match(/\d+/)?.[0] || "0");
      return aNum - bNum;
    });

  console.log(`\nRebuilding ${book.slug}...`);
  console.log(`  Found ${chapterFiles.length} chapter files`);

  const chapters = [];
  for (const file of chapterFiles) {
    const chapterData = JSON.parse(readFileSync(join(bookDir, file), "utf-8"));
    chapters.push({
      name: chapterData.chapterName || `Chapter ${file}`,
      slug: chapterData.chapterSlug || file.replace(".json", ""),
      sortOrder: chapterData.sortOrder || chapters.length + 1,
      isFreeDemo: chapterData.isFreeDemo || false,
      questions: chapterData.questions || [],
    });
  }

  const bookData = {
    name: `Dogar ${book.subject}`,
    slug: book.slug,
    description: `Dogar ECAT ${book.subject} MCQs`,
    coverColor: "#1152d4",
    price: 0,
    exam: book.exam,
    subject: book.subject,
    chapters,
  };

  writeFileSync(join(bookDir, "book.json"), JSON.stringify(bookData, null, 2), "utf-8");
  console.log(`  Created book.json with ${chapters.length} chapters and ${chapters.reduce((sum, ch) => sum + ch.questions.length, 0)} questions`);
}

async function main() {
  console.log("Rebuilding book.json files from chapter files...\n");

  for (const book of BOOKS) {
    rebuildBook(book);
  }

  console.log("\n✅ Done!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
