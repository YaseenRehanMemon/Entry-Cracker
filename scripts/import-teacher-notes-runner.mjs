import "dotenv/config";
import { readdirSync, readFileSync, existsSync } from "fs";
import { join } from "path";
import { prisma } from "../lib/db.ts";
import { TEACHER_NOTES_MAP } from "../lib/teacher-notes-map.ts";

const NOTES_ROOT = join(process.cwd(), "Books", "notes-json");

function loadNote(dirPath) {
  return JSON.parse(readFileSync(join(dirPath, "output.json"), "utf-8"));
}

async function importBookNotes(bookSlug) {
  const book = await prisma.book.findUnique({
    where: { slug: bookSlug },
    select: { id: true, slug: true },
  });

  if (!book) {
    throw new Error(`Book not found for slug: ${bookSlug}`);
  }

  const mapping = TEACHER_NOTES_MAP[bookSlug] ?? [];
  if (!mapping.length) {
    throw new Error(`No teacher note mapping found for ${bookSlug}`);
  }

  const dirs = readdirSync(NOTES_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(NOTES_ROOT, entry.name, "output.json")))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const mappingBySlug = new Map(mapping.map((item, index) => [item.noteSlug, { ...item, sortOrder: index + 1 }]));

  const imported = [];

  await prisma.$transaction(async (tx) => {
    await tx.bookNote.deleteMany({ where: { bookId: book.id } });

    for (const slug of dirs) {
      const note = loadNote(join(NOTES_ROOT, slug));
      const meta = mappingBySlug.get(slug);
      if (!meta) continue;

      const created = await tx.bookNote.create({
        data: {
          bookId: book.id,
          slug,
          label: meta.label,
          title: note.title,
          chapter: note.chapter,
          subject: note.subject,
          exam: note.exam,
          teacherName: note.teacherName,
          sortOrder: meta.sortOrder,
          chapterSlugs: meta.chapterSlugs,
          blocks: note.blocks,
          sourceIssues: note.sourceIssues,
        },
        select: { id: true, slug: true },
      });

      imported.push(created);
    }
  }, { timeout: 120000 });

  return imported;
}

async function main() {
  const bookSlug = process.argv[2] ?? "sir-zohaib-physics-mcqs";
  const imported = await importBookNotes(bookSlug);
  console.log(JSON.stringify({
    bookSlug,
    importedCount: imported.length,
    importedSlugs: imported.map((item) => item.slug),
  }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
