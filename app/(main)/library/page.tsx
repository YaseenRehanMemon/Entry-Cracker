import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Library | MCQ360" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SUBJECT_COLORS } from "@/lib/constants";
import LibraryGrid from "@/components/library/LibraryGrid";
import LibraryClient from "@/components/library/LibraryClient";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getCachedBooks } from "@/lib/cached-queries";
import { getSiteSettings, resolveBundlePaymentDetails, resolvePaymentDetails } from "@/lib/settings";
import { Play, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { BUNDLE_TYPES } from "@/lib/constants";
import {
  getBooksForBundle,
  getBundleOriginalPrice,
  getEffectiveBookPrice,
  getSeriesLabel,
  getTotalQuestionCount,
  hasMeaningfulChapterStructure,
  isHiddenFromStorefront,
} from "@/lib/catalog";

interface LibraryPageProps {
  searchParams: Promise<{
    source?: string;
    bookId?: string;
    bookIds?: string;
    bundleType?: string;
    offer?: string;
    checkout?: string;
  }>;
}

export default async function LibraryPage({ searchParams }: LibraryPageProps) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const role = session?.user?.role || "USER";
  const isAdmin = role === "ADMIN";
  const preferredExamSlug = session?.user?.academicGoals?.[0]?.toLowerCase() ?? null;
  const params = await searchParams;

  const [books, accessibleIds, lastSession, comingSoonBooks, siteSettings, pendingPurchases] = await Promise.all([
    getCachedBooks(),
    userId ? getUserAccessibleBookIds(userId, role) : Promise.resolve(new Set<string>()),
    userId 
      ? prisma.practiceSession.findFirst({
          where: { userId, isComplete: false },
          orderBy: { lastActiveAt: "desc" },
          include: { chapter: { include: { book: true } } }
        })
      : Promise.resolve(null),
    prisma.book.findMany({
      where: { isComingSoon: true },
      include: {
        subject: {
          include: { exam: true },
        },
      },
      orderBy: { name: "asc" },
    }).catch(() => []),
    getSiteSettings(),
    userId
      ? prisma.purchase.findMany({
          where: { userId, status: "PENDING" },
          select: { bookId: true, bundleType: true },
        })
      : Promise.resolve([]),
  ]);
  const disabledBookIds = new Set(siteSettings.disabledBookIds);

  type PendingPurchase = { bookId: string | null; bundleType: string | null };
  const pendingBookIds = new Set((pendingPurchases as PendingPurchase[]).filter((purchase) => purchase.bookId).map((purchase) => purchase.bookId!));
  const pendingBundleTypes = new Set((pendingPurchases as PendingPurchase[]).filter((purchase) => purchase.bundleType).map((purchase) => purchase.bundleType!));

  // Get per-book attempt stats in a single query (only if logged in)
  let bookStatsMap = new Map<string, { attempted: number; accuracy: number | null }>();
  
  if (userId) {
    const bookStats = await prisma.$queryRaw<
      { bookId: string; attempted: bigint; correct: bigint; total: bigint }[]
    >`
      SELECT
        ch."bookId",
        COUNT(DISTINCT ua."questionId")               AS attempted,
        COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
        COUNT(*)                                       AS total
      FROM "UserAttempt" ua
      JOIN "Question" q  ON q.id  = ua."questionId"
      JOIN "Chapter"  ch ON ch.id = q."chapterId"
      WHERE ua."userId" = ${userId}
      GROUP BY ch."bookId"
    `;

    bookStatsMap = new Map(
      bookStats.map((r) => [
        r.bookId,
        {
          attempted: Number(r.attempted),
          accuracy: Number(r.total) > 0
            ? Math.round((Number(r.correct) / Number(r.total)) * 100)
            : null,
        },
      ])
    );
  }

  const visibleBooks = books
    .map((book) => ({ ...book, isEnabled: !disabledBookIds.has(book.id) }))
    .filter((book) => !isHiddenFromStorefront(book));

  const bookData = visibleBooks.map((b: (typeof books)[number]) => {
    const totalQuestions = getTotalQuestionCount(b);
    const hasAccess = isAdmin || accessibleIds.has(b.id);
    const hasFreeDemo = b.chapters.some((ch: { isFreeDemo: boolean }) => ch.isFreeDemo);
    const stats = bookStatsMap.get(b.id);

    return {
      id: b.id,
      name: b.name,
      type: b.type,
      subject: b.subject.name,
      exam: b.subject.exam.name,
      examSlug: b.subject.exam.slug,
      slug: b.slug,
      chapterCount: b.chapters.length,
      totalQuestions,
      noteCount: b._count?.notes ?? 0,
      paymentDetails: resolvePaymentDetails(siteSettings, b),
      hasAccess,
      pending: pendingBookIds.has(b.id),
      hasFreeDemo,
      price: getEffectiveBookPrice(b),
      subjectColor: SUBJECT_COLORS[b.subject.name] || b.coverColor,
      seriesLabel: getSeriesLabel(b.name),
      hasMeaningfulChapterStructure: hasMeaningfulChapterStructure(b.chapters),
      attempted: stats?.attempted || 0,
      accuracy: stats?.accuracy ?? null,
    };
  });

  bookData.sort((a: { hasAccess: boolean; name: string }, b: { hasAccess: boolean; name: string }) => {
    if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  const totalBooks = bookData.length;
  const totalQuestions = bookData.reduce((sum, book) => sum + book.totalQuestions, 0);
  const hasFullAccess = isAdmin || (bookData.length > 0 && accessibleIds.size >= bookData.length);
  const bundleCards = Object.values(BUNDLE_TYPES)
    .filter((bundle) => bundle.examSlug)
    .map((bundle) => {
      const bundleBooks = getBooksForBundle(bundle.id, visibleBooks);
      if (bundleBooks.length === 0) return null;

      return {
        ...bundle,
        id: bundle.id,
        price: siteSettings.bundlePrices[bundle.id as keyof typeof siteSettings.bundlePrices] ?? bundle.price,
        originalPrice: getBundleOriginalPrice(bundleBooks, bundle.id),
        bookCount: bundleBooks.length,
        questionCount: bundleBooks.reduce((sum, book) => sum + getTotalQuestionCount(book), 0),
        includedBookIds: bundleBooks.map((book) => book.id),
        paymentDetails: resolveBundlePaymentDetails(siteSettings, bundle.id),
        owned: isAdmin || bundleBooks.every((book) => accessibleIds.has(book.id)),
        pending: pendingBundleTypes.has(bundle.id),
      };
    })
    .filter((bundle): bundle is NonNullable<typeof bundle> => Boolean(bundle))
    .sort((a, b) => {
      const order = ["MDCAT_BUNDLE", "ECAT_BUNDLE", "NET_BUNDLE", "SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE"];
      return order.indexOf(a.id) - order.indexOf(b.id);
    });

  const fullAccessOriginalPrice = getBundleOriginalPrice(getBooksForBundle("FULL_ACCESS", visibleBooks));
  const fullAccessOfferPrice = siteSettings.bundlePrices.FULL_ACCESS ?? BUNDLE_TYPES.FULL_ACCESS.price;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 text-text-primary">Library</h1>
          <p className="text-body text-text-secondary mt-1">Explore books and packs by exam</p>
        </div>
        <div className="flex items-center gap-3">
          <LibraryClient userId={userId} />
          {userId && (
            <a
              href="/library/wrong-questions"
              className="text-body-sm font-medium text-accent hover:text-accent-hover"
            >
              Wrong Questions →
            </a>
          )}
        </div>
      </div>

      <WhatsAppHelpLink
        message="Hi, I need help choosing the right books or bundle on MCQ360."
        label="Need help choosing books?"
        description="Ask on WhatsApp"
        className="w-full sm:w-auto"
      />

      {lastSession && (
        <Link
          href={`/books/${lastSession.chapter.bookId}/chapters/${lastSession.chapterId}/practice`}
          className="flex items-center justify-between p-4 rounded-xl bg-surface-secondary border border-accent/20 hover:border-accent/40 shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
              <Play className="h-5 w-5 fill-current" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-accent uppercase tracking-widest">Continue</p>
              <h3 className="text-body font-bold text-text-primary">
                {lastSession.chapter.book.name}
              </h3>
              <p className="text-caption text-text-secondary">
                {lastSession.chapter.name.split(" - ")[0]} • Q {lastSession.currentIndex + 1}/{lastSession.totalQuestions}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-text-tertiary group-hover:text-accent group-hover:translate-x-1 transition-all" />
        </Link>
      )}

      <LibraryGrid
        books={bookData}
        bundles={bundleCards}
        allBooksFree={siteSettings.allBooksFree}
        initialSelectedExam={preferredExamSlug}
        fullAccess={{
          price: fullAccessOfferPrice,
          originalPrice: fullAccessOriginalPrice,
          totalBooks,
          totalQuestions,
          hasAccess: hasFullAccess,
          pending: pendingBundleTypes.has("FULL_ACCESS"),
        }}
        bankDetails={siteSettings.bankDetails}
        isLoggedIn={Boolean(userId)}
        initialTargetBookId={params.bookId ?? null}
        initialTargetBookIds={params.bookIds ? params.bookIds.split(",").filter(Boolean) : []}
        initialTargetBundleType={params.bundleType ?? null}
        initialTargetOffer={params.offer ?? null}
        initialOpenCheckout={params.checkout === "1"}
      />

      {/* Coming Soon Section */}
      {comingSoonBooks.filter((book) => !disabledBookIds.has(book.id)).length > 0 && (
        <div className="p-4 rounded-xl bg-surface-secondary border border-border-default">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-accent" />
            <h2 className="text-body font-semibold text-text-primary">Coming Soon</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {comingSoonBooks.filter((book) => !disabledBookIds.has(book.id)).map((book) => (
              <div
                key={book.id}
                className="p-3 rounded-lg bg-surface-tertiary/50 border border-border-default/50"
              >
                <p className="text-[10px] font-medium text-text-tertiary uppercase tracking-wide">{book.subject.exam.name} • {book.subject.name}</p>
                <p className="text-body-sm font-semibold text-text-primary">{book.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
