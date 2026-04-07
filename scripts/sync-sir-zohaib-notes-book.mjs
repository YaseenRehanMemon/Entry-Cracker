import "dotenv/config";
import { prisma } from "../lib/db.ts";

const SOURCE_BOOK_SLUG = "sir-zohaib-physics-mcqs";
const TARGET_BOOK_SLUG = "sir-zohaib-physics-notes";

async function main() {
  const sourceBook = await prisma.book.findUnique({
    where: { slug: SOURCE_BOOK_SLUG },
    select: {
      id: true,
      subjectId: true,
      coverColor: true,
    },
  });

  if (!sourceBook) {
    throw new Error(`Source book not found: ${SOURCE_BOOK_SLUG}`);
  }

  const targetBook = await prisma.book.upsert({
    where: { slug: TARGET_BOOK_SLUG },
    update: {
      name: "Sir Zuhaib Physics Notes",
      description: "Teacher-authored digital physics notes for MDCAT and ECAT preparation.",
      coverColor: sourceBook.coverColor,
      type: "NOTES",
      subjectId: sourceBook.subjectId,
      price: 199,
      isComingSoon: false,
    },
    create: {
      name: "Sir Zuhaib Physics Notes",
      slug: TARGET_BOOK_SLUG,
      description: "Teacher-authored digital physics notes for MDCAT and ECAT preparation.",
      coverColor: sourceBook.coverColor,
      type: "NOTES",
      subjectId: sourceBook.subjectId,
      price: 199,
      isComingSoon: false,
    },
    select: {
      id: true,
      slug: true,
      name: true,
      type: true,
      price: true,
    },
  });

  const deleted = await prisma.bookNote.deleteMany({
    where: {
      bookId: {
        in: [sourceBook.id, targetBook.id],
      },
    },
  });

  console.log(JSON.stringify({
    sourceBookSlug: SOURCE_BOOK_SLUG,
    targetBook,
    clearedNotes: deleted.count,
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
