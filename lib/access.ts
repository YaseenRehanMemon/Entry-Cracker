import { prisma } from "@/lib/db";
import { BUNDLE_TYPES } from "@/lib/constants";
import { getSiteSettings } from "@/lib/settings";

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
    select: { subject: { select: { exam: { select: { slug: true } } } } },
  });

  // Check if any bundle covers this book
  for (const bp of bundlePurchases) {
    if (bp.bundleType === "FULL_ACCESS") return true;

    const bundleDef = BUNDLE_TYPES[bp.bundleType as keyof typeof BUNDLE_TYPES];
    if (bundleDef && "examSlug" in bundleDef && bundleDef.examSlug && book) {
      if (book.subject.exam.slug === bundleDef.examSlug) return true;
    }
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
    // Check exam-specific bundles
    const examSlugs: string[] = [];
    for (const bt of bundleTypes) {
      const bundleDef = BUNDLE_TYPES[bt as keyof typeof BUNDLE_TYPES];
      if (bundleDef && "examSlug" in bundleDef && bundleDef.examSlug) {
        examSlugs.push(bundleDef.examSlug);
      }
    }

    if (examSlugs.length > 0) {
      const bundleBooks = await prisma.book.findMany({
        where: { subject: { exam: { slug: { in: examSlugs } } } },
        select: { id: true },
      });
      for (const b of bundleBooks) accessibleIds.add(b.id);
    }
  }

  return accessibleIds;
}
