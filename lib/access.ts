import { prisma } from "@/lib/db";
import { BUNDLE_TYPES } from "@/lib/constants";
import { getSiteSettings } from "@/lib/settings";
import { getBooksForBundle, isBookIncludedInBundle } from "@/lib/catalog";

/**
 * Check if a user has access to a specific book.
 * Access is granted if:
 * 1. User is admin
 * 2. User has a UserBookAccess record (admin-granted)
 * 3. User has an approved, non-expired Purchase for this book
 * 4. User has an approved, non-expired bundle purchase covering this book's exam
 */
export async function hasBookAccess(
  userId: string,
  role: string,
  bookId: string
): Promise<boolean> {
  if (role === "ADMIN") return true;

  // Global free mode check
  const settings = await getSiteSettings();
  if (settings.allBooksFree) return true;

  // Check admin-granted access
  const manualAccess = await prisma.userBookAccess.findUnique({
    where: { userId_bookId: { userId, bookId } },
  });
  if (manualAccess) return true;

  const now = new Date();

  // Check direct book purchase
  const directPurchase = await prisma.purchase.findFirst({
    where: {
      userId,
      bookId,
      status: "APPROVED",
      OR: [{ endDate: null }, { endDate: { gt: now } }],
    },
  });
  if (directPurchase) return true;

  // Check bundle purchases
  const bundlePurchases = await prisma.purchase.findMany({
    where: {
      userId,
      bundleType: { not: null },
      status: "APPROVED",
      OR: [{ endDate: null }, { endDate: { gt: now } }],
    },
    select: { bundleType: true },
  });

  if (bundlePurchases.length === 0) return false;

  // Fetch book once before the loop
  const book = await prisma.book.findUnique({
    where: { id: bookId },
    select: {
      id: true,
      slug: true,
      name: true,
      subject: { select: { name: true, exam: { select: { slug: true, name: true } } } },
      chapters: { select: { _count: { select: { questions: true } } } },
      price: true,
    },
  });

  // Check if any bundle covers this book
  for (const bp of bundlePurchases) {
    if (book && isBookIncludedInBundle(bp.bundleType as keyof typeof BUNDLE_TYPES, book)) return true;
  }

  return false;
}

/**
 * Get all book IDs a user has access to.
 * Combines: admin-granted access + direct purchases + bundle resolutions.
 */
export async function getUserAccessibleBookIds(
  userId: string,
  role: string
): Promise<Set<string>> {
  // Check global free mode first
  const settings = await getSiteSettings();
  if (role === "ADMIN" || settings.allBooksFree) {
    const allBooks = await prisma.book.findMany({ select: { id: true } });
    return new Set(allBooks.map((b: { id: string }) => b.id));
  }

  const now = new Date();

  // Parallel fetch: manual access + approved purchases
  const [manualAccess, purchases] = await Promise.all([
    prisma.userBookAccess.findMany({
      where: { userId },
      select: { bookId: true },
    }),
    prisma.purchase.findMany({
      where: {
        userId,
        status: "APPROVED",
        OR: [{ endDate: null }, { endDate: { gt: now } }],
      },
      select: { bookId: true, bundleType: true },
    }),
  ]);

  const accessibleIds = new Set<string>();

  // Add manual access
  for (const a of manualAccess) {
    accessibleIds.add(a.bookId);
  }

  // Add direct book purchases
  const bundleTypes: string[] = [];
  for (const p of purchases) {
    if (p.bookId) {
      accessibleIds.add(p.bookId);
    }
    if (p.bundleType) {
      bundleTypes.push(p.bundleType);
    }
  }

  // Resolve bundles
  if (bundleTypes.includes("FULL_ACCESS")) {
    const allBooks = await prisma.book.findMany({ select: { id: true } });
    for (const b of allBooks) accessibleIds.add(b.id);
  } else {
    if (bundleTypes.length > 0) {
      const allBooks = await prisma.book.findMany({
        include: {
          subject: { include: { exam: true } },
          chapters: { include: { _count: { select: { questions: true } } } },
        },
      });

      for (const bt of bundleTypes) {
        const bundleBooks = getBooksForBundle(bt as keyof typeof BUNDLE_TYPES, allBooks);
        for (const b of bundleBooks) accessibleIds.add(b.id);
      }
    }
  }

  return accessibleIds;
}
