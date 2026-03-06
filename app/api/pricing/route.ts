import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BUNDLE_TYPES } from "@/lib/constants";
import { getSiteSettings } from "@/lib/settings";
import { getUserAccessibleBookIds } from "@/lib/access";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    const role = session?.user?.role || "USER";

    const siteSettings = await getSiteSettings();

    const [books, accessibleIds, pendingPurchases] = await Promise.all([
      prisma.book.findMany({
        where: { price: { gt: 0 } },
        include: {
          subject: { include: { exam: true } },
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

    const bookList = books.map((b: (typeof books)[number]) => ({
      id: b.id,
      name: b.name,
      price: b.price,
      subject: b.subject.name,
      exam: b.subject.exam.name,
      examSlug: b.subject.exam.slug,
      owned: accessibleIds.has(b.id),
      pending: pendingBookIds.has(b.id),
    }));

    const bundles = Object.values(BUNDLE_TYPES).map((bundle) => ({
      ...bundle,
      price: siteSettings.bundlePrices[bundle.id as keyof typeof siteSettings.bundlePrices],
      owned: role === "ADMIN" || (
        bundle.examSlug
          ? bookList.filter((b: { examSlug: string; owned: boolean }) => b.examSlug === bundle.examSlug).every((b: { owned: boolean }) => b.owned)
          : bookList.every((b: { owned: boolean }) => b.owned)
      ),
      pending: pendingBundles.has(bundle.id),
    }));

    return NextResponse.json({
      books: bookList,
      bundles,
      bankDetails: siteSettings.bankDetails,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
