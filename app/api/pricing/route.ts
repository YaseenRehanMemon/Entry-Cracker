import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { applyPromoDiscount } from "@/lib/promo";
import { resolvePromoCampaign } from "@/lib/promo-server";
import { BUNDLE_TYPES } from "@/lib/constants";
import { getSiteSettings, resolveBundlePaymentDetails } from "@/lib/settings";
import { getUserAccessibleBookIds } from "@/lib/access";
import {
  getBooksForBundle,
  getBundleOriginalPrice,
  getEffectiveBookPrice,
  isHiddenFromStorefront,
} from "@/lib/catalog";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    const role = session?.user?.role || "USER";
    const siteSettings = await getSiteSettings();
    const disabledBookIds = new Set(siteSettings.disabledBookIds);
    const promo = await resolvePromoCampaign(new URL(request.url).searchParams.get("promo"));

    const [books, accessibleIds, pendingPurchases] = await Promise.all([
      prisma.book.findMany({
        include: {
          subject: { include: { exam: true } },
          chapters: { include: { _count: { select: { questions: true } } } },
        },
        orderBy: { name: "asc" },
      }),
      userId ? getUserAccessibleBookIds(userId, role) : Promise.resolve(new Set<string>()),
      userId 
        ? prisma.purchase.findMany({
            where: { userId, status: "PENDING" },
            select: { bookId: true, bundleType: true },
          })
        : Promise.resolve([]),
    ]);

    type PurchaseSelect = { bookId: string | null; bundleType: string | null };
    const pendingBookIds = new Set((pendingPurchases as PurchaseSelect[]).filter((p) => p.bookId).map((p) => p.bookId!));
    const pendingBundles = new Set((pendingPurchases as PurchaseSelect[]).filter((p) => p.bundleType).map((p) => p.bundleType!));

    const storefrontBooks = books.map((book) => ({
      ...book,
      isEnabled: !disabledBookIds.has(book.id),
    }));

    const bookList = storefrontBooks
      .filter((b) => !isHiddenFromStorefront(b))
      .map((b: (typeof books)[number]) => ({
      id: b.id,
      slug: b.slug,
      name: b.name,
      price: getEffectiveBookPrice(b),
      subject: b.subject.name,
      exam: b.subject.exam.name,
      examSlug: b.subject.exam.slug,
      owned: accessibleIds.has(b.id),
      pending: pendingBookIds.has(b.id),
    }));

    const bundles = Object.values(BUNDLE_TYPES).map((bundle) => ({
      ...bundle,
      price: siteSettings.bundlePrices[bundle.id as keyof typeof siteSettings.bundlePrices] ?? bundle.price,
      discountedPrice: applyPromoDiscount(
        siteSettings.bundlePrices[bundle.id as keyof typeof siteSettings.bundlePrices] ?? bundle.price,
        promo
      ),
      originalPrice: getBundleOriginalPrice(getBooksForBundle(bundle.id, storefrontBooks), bundle.id),
      includedBooks: getBooksForBundle(bundle.id, storefrontBooks).map((b) => ({
        id: b.id,
        slug: b.slug,
        name: b.name,
        exam: b.subject.exam.name,
        subject: b.subject.name,
      })),
      bankDetails: resolveBundlePaymentDetails(siteSettings, bundle.id),
      owned: role === "ADMIN" || (
        getBooksForBundle(bundle.id, storefrontBooks).every((b) => accessibleIds.has(b.id))
      ),
      pending: pendingBundles.has(bundle.id),
    }));

    return NextResponse.json({
      books: bookList,
      bundles,
      bankDetails: siteSettings.bankDetails,
      promo,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
