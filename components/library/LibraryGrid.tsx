"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ActivePromoBanner from "@/components/promo/ActivePromoBanner";
import { usePromo } from "@/components/providers/PromoProvider";
import ProgressBar from "@/components/ui/ProgressBar";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import { useToast } from "@/components/ui/Toast";
import { applyPromoDiscount } from "@/lib/promo";
import { ArrowRight, BookOpen, Check, Clock, Lock, MoveRight, ShoppingCart, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BookItem {
  id: string;
  name: string;
  slug?: string;
  type?: string;
  subject: string;
  exam: string;
  examSlug: string;
  chapterCount: number;
  totalQuestions: number;
  noteCount?: number;
  paymentDetails?: { bankName: string; accountTitle: string; accountNumber: string };
  hasAccess: boolean;
  pending: boolean;
  hasFreeDemo: boolean;
  price: number;
  subjectColor: string;
  seriesLabel: string;
  hasMeaningfulChapterStructure: boolean;
  attempted: number;
  accuracy: number | null;
}

interface BundleItem {
  id: string;
  label: string;
  shortLabel?: string;
  badgeLabel?: string;
  description: string;
  examSlug: string | null;
  price: number;
  originalPrice: number;
  bookCount: number;
  questionCount: number;
  includedBookIds: string[];
  paymentDetails?: { bankName: string; accountTitle: string; accountNumber: string };
  owned: boolean;
  pending?: boolean;
}

interface FullAccessSummary {
  price: number;
  originalPrice: number;
  totalBooks: number;
  totalQuestions: number;
  hasAccess: boolean;
  pending?: boolean;
}

interface LibraryGridProps {
  books: BookItem[];
  bundles: BundleItem[];
  fullAccess: FullAccessSummary;
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
  allBooksFree: boolean;
  isLoggedIn: boolean;
  initialSelectedExam?: string | null;
  initialTargetBookId?: string | null;
  initialTargetBookIds?: string[];
  initialTargetBundleType?: string | null;
  initialTargetOffer?: string | null;
  initialOpenCheckout?: boolean;
}

export default function LibraryGrid({
  books,
  bundles,
  fullAccess,
  bankDetails,
  allBooksFree,
  isLoggedIn,
  initialSelectedExam,
  initialTargetBookId,
  initialTargetBookIds = [],
  initialTargetBundleType,
  initialTargetOffer,
  initialOpenCheckout = false,
}: LibraryGridProps) {
  const router = useRouter();
  const { promo, promoCode, applying, applyPromoCode, clearPromo } = usePromo();
  const { toast } = useToast();
  const isFlpBook = (book: BookItem) => book.subject === "Mock Tests" || book.slug?.startsWith("net-engineering-flp-") === true;
  const regularBooks = useMemo(() => books.filter((book) => !isFlpBook(book)), [books]);
  const flpBooks = useMemo(() => books.filter((book) => isFlpBook(book)), [books]);
  const discountedBundles = useMemo(
    () =>
      bundles.map((bundle) => ({
        ...bundle,
        discountedPrice: applyPromoDiscount(bundle.price, promo),
      })),
    [bundles, promo]
  );
  const discountedFullAccess = useMemo(
    () => ({
      ...fullAccess,
      discountedPrice: applyPromoDiscount(fullAccess.price, promo),
    }),
    [fullAccess, promo]
  );
  const initialExamFromIntent =
    discountedBundles.find((bundle) => bundle.id === initialTargetBundleType)?.examSlug
    ?? books.find((book) => book.id === initialTargetBookId)?.examSlug
    ?? (
      initialTargetBookIds.length > 0
        ? (() => {
            const targetBooks = books.filter((book) => initialTargetBookIds.includes(book.id));
            return targetBooks.length > 0 && targetBooks.every((book) => book.examSlug === targetBooks[0].examSlug)
              ? targetBooks[0].examSlug
              : null;
          })()
        : null
    )
    ?? initialSelectedExam
    ?? discountedBundles[0]?.examSlug
    ?? "mdcat";
  const [selectedExam, setSelectedExam] = useState<string>(
    discountedBundles.some((bundle) => bundle.examSlug === initialExamFromIntent)
      ? initialExamFromIntent
      : (discountedBundles[0]?.examSlug ?? "mdcat")
  );
  const [activeTab, setActiveTab] = useState<"books" | "flps">(
    books.find((book) => book.id === initialTargetBookId && isFlpBook(book)) ? "flps" : "books"
  );
  const [cartIds, setCartIds] = useState<string[]>(initialTargetBookIds);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [modal, setModal] = useState<{
    open: boolean;
    itemName: string;
    price: number;
    bookId?: string;
    bookIds?: string[];
    bookItems?: Array<{ id: string; name: string; price: number }>;
    bundleType?: string;
    bankDetailsOverride?: { bankName: string; accountTitle: string; accountNumber: string };
  }>({ open: false, itemName: "", price: 0 });
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const hasAutoOpenedCheckoutRef = useRef(false);

  const selectedBundle = discountedBundles.find((bundle) => bundle.examSlug === selectedExam) ?? discountedBundles[0] ?? null;
  const selectedBooks = useMemo(
    () =>
      regularBooks
        .filter((book) => selectedBundle?.includedBookIds.includes(book.id))
        .sort((a, b) => {
          if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
          if (a.pending !== b.pending) return a.pending ? -1 : 1;
          if (b.totalQuestions !== a.totalQuestions) return b.totalQuestions - a.totalQuestions;
          return a.name.localeCompare(b.name);
        }),
    [regularBooks, selectedBundle]
  );
  const selectedAttempted = selectedBooks.reduce((sum, book) => sum + book.attempted, 0);
  const selectedQuestions = selectedBooks.reduce((sum, book) => sum + book.totalQuestions, 0);
  const progressPct = selectedQuestions > 0 ? Math.round((selectedAttempted / selectedQuestions) * 100) : 0;
  const accent = getExamAccent(selectedExam);
  const targetBook = books.find((book) => book.id === initialTargetBookId) ?? null;
  const targetBundle = discountedBundles.find((bundle) => bundle.id === initialTargetBundleType) ?? null;
  const highlightFullAccess = initialTargetOffer === "FULL_ACCESS" || (!targetBook && !targetBundle);

  const cartBooks = useMemo(
    () => books.filter((book) => cartIds.includes(book.id)),
    [books, cartIds]
  );
  const cartTotal = cartBooks.reduce((sum, book) => sum + book.price, 0);
  const cartExamSlug = cartBooks.length > 0 && cartBooks.every((book) => book.examSlug === cartBooks[0].examSlug)
    ? cartBooks[0].examSlug
    : null;
  const cartExamBundle = cartExamSlug
    ? discountedBundles.find((bundle) => bundle.examSlug === cartExamSlug) ?? null
    : null;

  const bookGroups = useMemo(() => {
    const byExam = new Map<string, { exam: string; examSlug: string; books: BookItem[] }>();

    for (const book of regularBooks) {
      const existing = byExam.get(book.examSlug);
      if (existing) {
        existing.books.push(book);
      } else {
        byExam.set(book.examSlug, {
          exam: book.exam,
          examSlug: book.examSlug,
          books: [book],
        });
      }
    }

    return Array.from(byExam.values())
      .map((group) => ({
        ...group,
        books: group.books.sort((a, b) => {
          if (a.id === initialTargetBookId) return -1;
          if (b.id === initialTargetBookId) return 1;
          if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
          if (a.pending !== b.pending) return a.pending ? -1 : 1;
          return a.name.localeCompare(b.name);
        }),
      }))
      .sort((a, b) => {
        const aPreferred = a.examSlug === initialSelectedExam ? 1 : 0;
        const bPreferred = b.examSlug === initialSelectedExam ? 1 : 0;
        if (aPreferred !== bPreferred) return bPreferred - aPreferred;
        return a.exam.localeCompare(b.exam);
      });
  }, [regularBooks, initialSelectedExam, initialTargetBookId]);

  const openModal = (
    itemName: string,
    price: number,
    bookId?: string,
    bundleType?: string,
    bookIds?: string[],
    bookItems?: Array<{ id: string; name: string; price: number }>,
    bankDetailsOverride?: { bankName: string; accountTitle: string; accountNumber: string }
  ) => {
    setModal({ open: true, itemName, price, bookId, bundleType, bookIds, bookItems, bankDetailsOverride });
  };

  useEffect(() => {
    if (allBooksFree) return;
    if (!initialOpenCheckout || !isLoggedIn || hasAutoOpenedCheckoutRef.current) return;

    let nextModal:
      | Parameters<typeof openModal>
      | null = null;

    if (initialTargetBookIds.length > 0) {
      const initialCartBooks = books.filter((book) => initialTargetBookIds.includes(book.id));
      if (initialCartBooks.length > 0) {
        hasAutoOpenedCheckoutRef.current = true;
        nextModal = [
          initialCartBooks.length === 1 ? initialCartBooks[0].name : `${initialCartBooks.length} selected books`,
          initialCartBooks.reduce((sum, book) => sum + book.price, 0),
          undefined,
          undefined,
          initialCartBooks.map((book) => book.id),
          initialCartBooks.map((book) => ({ id: book.id, name: book.name, price: book.price }))
        ];
      }
    }

    if (!nextModal && initialTargetOffer === "FULL_ACCESS") {
      hasAutoOpenedCheckoutRef.current = true;
      nextModal = ["Full Access", fullAccess.price, undefined, "FULL_ACCESS"];
    }

    if (!nextModal && targetBundle) {
      hasAutoOpenedCheckoutRef.current = true;
      nextModal = [targetBundle.label, targetBundle.price, undefined, targetBundle.id, undefined, undefined, targetBundle.paymentDetails];
    }

    if (!nextModal && targetBook) {
      hasAutoOpenedCheckoutRef.current = true;
      nextModal = [targetBook.name, targetBook.price, targetBook.id];
    }

    if (!nextModal) return;

    const timeoutId = window.setTimeout(() => {
      openModal(...nextModal!);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [
    allBooksFree,
    books,
    fullAccess.price,
    initialOpenCheckout,
    initialTargetBookIds,
    initialTargetOffer,
    isLoggedIn,
    targetBook,
    targetBundle,
  ]);

  if (books.length === 0) {
    return (
      <div className="text-center py-16">
        <BookOpen className="h-12 w-12 text-text-tertiary mx-auto mb-4" strokeWidth={1.5} />
        <p className="text-body font-medium text-text-primary">No books available</p>
      </div>
    );
  }

  const startCheckout = (
    itemName: string,
    price: number,
    bookId?: string,
    bundleType?: string,
    bookIds?: string[],
    bookItems?: Array<{ id: string; name: string; price: number }>,
    bankDetailsOverride?: { bankName: string; accountTitle: string; accountNumber: string }
  ) => {
    if (allBooksFree) {
      router.push("/my-library");
      return;
    }

    if (!isLoggedIn) {
      const callback = bookIds && bookIds.length > 0
        ? `/library?bookIds=${bookIds.join(",")}`
        : bundleType
          ? `/library?bundleType=${bundleType}${bookId ? `&bookId=${bookId}` : ""}`
          : `/library?bookId=${bookId ?? ""}`;
      router.push(`/login?callbackUrl=${encodeURIComponent(callback)}`);
      return;
    }

    openModal(itemName, price, bookId, bundleType, bookIds, bookItems, bankDetailsOverride);
  };

  const toggleCart = (bookId: string) => {
    setCartIds((prev) => (
      prev.includes(bookId)
        ? prev.filter((id) => id !== bookId)
        : [...prev, bookId]
    ));
    setCheckoutMessage(null);
  };

  const handlePromoSubmit = async () => {
    const result = await applyPromoCode(promoInput);

    if (result.reason === "already_applied") {
      toast("This promo code is already applied", "success");
      return;
    }

    if (!result.ok) {
      toast("Invalid promo code", "error");
      return;
    }

    setPromoInput("");
    toast("Promo code applied", "success");
  };

  const startCartCheckout = () => {
    if (cartBooks.length === 0) return;
    setCheckoutMessage(null);
    startCheckout(
      cartBooks.length === 1 ? cartBooks[0].name : `${cartBooks.length} selected books`,
      cartTotal,
      undefined,
      undefined,
      cartBooks.map((book) => book.id),
      cartBooks.map((book) => ({ id: book.id, name: book.name, price: book.price }))
    );
  };

  const handlePurchaseSuccess = async () => {
    const purchasedCount = modal.bookIds?.length ?? (modal.bookId || modal.bundleType ? 1 : 0);
    setCartIds((prev) => prev.filter((id) => !(modal.bookIds ?? []).includes(id)));
    setCheckoutMessage(
      purchasedCount > 1
        ? `Your ${purchasedCount} selected books are now pending review.`
        : "Your purchase is pending review."
    );
    router.refresh();
    setModal((current) => ({ ...current, open: false }));
  };

  return (
    <div className="space-y-6">
      {!allBooksFree && <ActivePromoBanner />}

      {allBooksFree && (
        <section className="rounded-2xl border border-accent/20 bg-surface-secondary p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Free mode</p>
              <h2 className="mt-2 text-h3 text-text-primary">All books are free right now</h2>
              <p className="mt-2 text-body-sm text-text-secondary">
                Open any book directly. Purchase steps, promo codes, and bundle offers are hidden while free mode is on.
              </p>
            </div>
            <Link href="/my-library">
              <Button>Open My Library</Button>
            </Link>
          </div>
        </section>
      )}

      {!allBooksFree && (
      <section className="rounded-2xl border border-border-default bg-surface-secondary p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-tertiary">Promo code</p>
            <h2 className="mt-2 text-h3 text-text-primary">Apply bundle discount</h2>
            <p className="mt-2 text-body-sm text-text-secondary">
              Enter a valid code directly here. If another code is active, the new valid one replaces it.
            </p>
          </div>

          <div className="w-full lg:max-w-xl">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Enter promo code"
                className="h-11 flex-1 rounded-lg border border-border-default bg-surface-primary px-4 text-body text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              />
              <Button onClick={handlePromoSubmit} loading={applying} className="sm:min-w-32">
                Apply Code
              </Button>
            </div>

            {promoCode && promo && (
              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-accent/20 bg-accent/8 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-body-sm font-semibold text-text-primary">{promo.code} is active</p>
                  <p className="mt-1 text-caption text-text-secondary">
                    {promo.discountPercent}% off bundles on this device.
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={clearPromo}>
                  Remove Code
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {checkoutMessage && (
        <div className="rounded-2xl border border-success/25 bg-success-bg px-5 py-4">
          <p className="text-body font-semibold text-text-primary">Thank you for your order.</p>
          <p className="text-body-sm text-text-secondary mt-1">{checkoutMessage}</p>
        </div>
      )}

      {/* Global Plans & Offers */}
      {!allBooksFree && (
      <section className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-tertiary">Best overall value</p>
            <h2 className="text-2xl md:text-3xl font-black text-text-primary mt-3">Full Access</h2>
            <p className="text-body text-text-secondary mt-3">
              Best first purchase for users who do not want to bounce between books and repeated payment decisions.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-body-sm text-text-secondary">
              <span className="px-3 py-2 rounded-lg border border-border-default bg-surface-primary/60">
                {fullAccess.totalBooks} books
              </span>
              <span className="px-3 py-2 rounded-lg border border-border-default bg-surface-primary/60">
                {fullAccess.totalQuestions.toLocaleString()} MCQs
              </span>
            </div>
          </div>

          <div className={cn(
            "w-full max-w-sm rounded-2xl border bg-surface-primary p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]",
            highlightFullAccess ? "border-border-strong" : "border-border-default"
          )}>
            <p className="text-caption text-text-tertiary line-through">
              Rs. {fullAccess.originalPrice.toLocaleString()}
            </p>
            <p className="text-3xl font-black text-text-primary mt-1">
              Rs. {discountedFullAccess.discountedPrice.toLocaleString()}
            </p>
            <p className="text-body-sm text-text-secondary mt-2">
              Save Rs. {(fullAccess.originalPrice - discountedFullAccess.discountedPrice).toLocaleString()} against buying books separately.
            </p>
            {promo && (
              <p className="mt-2 text-caption font-semibold text-accent">
                {promo.discountPercent}% Reddit promo applied
              </p>
            )}
            {fullAccess.hasAccess ? (
              <div className="mt-5 inline-flex w-full items-center justify-center gap-2 h-11 px-4 rounded-lg border border-border-default bg-surface-secondary text-text-primary font-semibold">
                Already included
              </div>
            ) : fullAccess.pending ? (
              <div className="mt-5 inline-flex w-full items-center justify-center gap-2 h-11 px-4 rounded-lg border border-border-default bg-surface-secondary text-text-secondary font-semibold">
                <Clock className="h-4 w-4" /> Purchase pending
              </div>
            ) : (
              <Button
                    className="mt-5 w-full"
                    onClick={() => startCheckout("Full Access", fullAccess.price, undefined, "FULL_ACCESS")}
                  >
                {isLoggedIn ? "Purchase Full Access" : "Login to Purchase"}
              </Button>
            )}
          </div>
        </div>
      </section>
      )}

      {!allBooksFree && discountedBundles.length > 0 && selectedBundle && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">Choose an Exam Pack</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              Packs stay above single-book buying because they reduce repeated purchase friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {discountedBundles.map((bundle) => {
              const selected = bundle.examSlug === selectedExam;
              const bundleAccent = getExamAccent(bundle.examSlug ?? "mdcat");

              return (
                <button
                  key={bundle.id}
                  type="button"
                  onClick={() => {
                    setSelectedExam(bundle.examSlug ?? selectedExam);
                    if (typeof window !== "undefined" && window.innerWidth < 768) {
                      requestAnimationFrame(() => {
                        detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                      });
                    }
                  }}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    selected
                      ? "border-border-strong bg-surface-secondary shadow-[0_0_0_1px_rgba(255,255,255,0.03)]"
                      : "border-border-default bg-surface-primary hover:bg-surface-secondary"
                  )}
                  style={selected ? { boxShadow: `inset 3px 0 0 ${bundleAccent}`, backgroundColor: bundleAccent + "10" } : undefined}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-tertiary">
                      {bundle.badgeLabel ?? bundle.examSlug?.toUpperCase()}
                    </p>
                    <span className={cn(
                      "inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em]",
                      selected ? "text-text-primary" : "text-text-tertiary"
                    )}>
                      {selected ? "Selected" : "Tap to view"}
                      <MoveRight className="h-3 w-3" />
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mt-2">{bundle.shortLabel ?? bundle.examSlug?.toUpperCase()}</h3>
                  <p className="text-caption mt-2">{bundle.bookCount} books • {bundle.questionCount.toLocaleString()} MCQs</p>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-caption text-text-tertiary line-through">
                      Rs. {bundle.originalPrice.toLocaleString()}
                    </span>
                    <span className="text-xl font-black" style={{ color: selected ? bundleAccent : undefined }}>
                      Rs. {bundle.discountedPrice.toLocaleString()}
                    </span>
                  </div>
                  {promo && (
                    <p className="mt-2 text-[11px] font-semibold" style={{ color: selected ? bundleAccent : "var(--color-accent)" }}>
                      {promo.discountPercent}% promo applied
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div ref={detailsRef} className="rounded-2xl border border-border-default bg-surface-secondary overflow-hidden scroll-mt-24">
            <div
              className="px-5 py-4 border-b border-border-default flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"
              style={{ boxShadow: `inset 4px 0 0 ${accent}` }}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-tertiary">
                  {(selectedBundle.badgeLabel ?? selectedBundle.examSlug?.toUpperCase())} pack
                </p>
                <h3 className="text-2xl font-black text-text-primary mt-2">{selectedBundle.label}</h3>
                <p className="text-body-sm text-text-secondary mt-2 max-w-2xl">{selectedBundle.description}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-body-sm text-text-secondary">
                  <span>{selectedBundle.bookCount} books</span>
                  <span>{selectedBundle.questionCount.toLocaleString()} MCQs</span>
                  {selectedAttempted > 0 && <span>{progressPct}% progress</span>}
                </div>
              </div>

              <div className="w-full lg:w-auto lg:min-w-72 rounded-2xl border border-border-default bg-surface-primary p-4">
                <p className="text-caption text-text-tertiary line-through">
                  Rs. {selectedBundle.originalPrice.toLocaleString()}
                </p>
                <p className="text-3xl font-black mt-1" style={{ color: accent }}>
                  Rs. {selectedBundle.discountedPrice.toLocaleString()}
                </p>
                <p className="text-body-sm text-text-secondary mt-2">
                  Save Rs. {(selectedBundle.originalPrice - selectedBundle.discountedPrice).toLocaleString()}
                </p>
                {promo && (
                  <p className="mt-2 text-caption font-semibold text-accent">
                    {promo.label} applied
                  </p>
                )}
                {selectedBundle.owned ? (
                  <div className="mt-4 inline-flex w-full items-center justify-center gap-2 h-11 px-4 rounded-lg border border-border-default bg-surface-secondary text-text-primary font-semibold">
                    Already included
                  </div>
                ) : selectedBundle.pending ? (
                  <div className="mt-4 inline-flex w-full items-center justify-center gap-2 h-11 px-4 rounded-lg border border-border-default bg-surface-secondary text-text-secondary font-semibold">
                    <Clock className="h-4 w-4" /> Purchase pending
                  </div>
                ) : (
                  <Button
                    className="mt-4 w-full"
                    onClick={() => startCheckout(selectedBundle.label, selectedBundle.price, undefined, selectedBundle.id, undefined, undefined, selectedBundle.paymentDetails)}
                  >
                    {isLoggedIn ? "Purchase Pack" : "Login to Purchase"}
                  </Button>
                )}
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {selectedBooks.map((book) => (
                <CompactSelectedBookCard
                  key={book.id}
                  book={book}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {!allBooksFree && cartBooks.length > 0 && (
        <section className="rounded-2xl border border-border-default bg-surface-secondary p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Selected books</p>
              <h2 className="text-h3 text-text-primary mt-2">
                {cartBooks.length} books · Rs. {cartTotal.toLocaleString()}
              </h2>
              <p className="text-body-sm text-text-secondary mt-2">
                Keep the cart on the Library page so users can discover and buy without bouncing to a separate screen.
              </p>
              {cartExamBundle && cartExamBundle.discountedPrice <= cartTotal && (
                <p className="text-body-sm text-accent mt-2">
                  Better value available: {cartExamBundle.label} for Rs. {cartExamBundle.discountedPrice.toLocaleString()}.
                </p>
              )}
              {discountedFullAccess.discountedPrice <= cartTotal && (
                <p className="text-body-sm text-accent mt-1">
                  Full Access is also cheaper at Rs. {discountedFullAccess.discountedPrice.toLocaleString()}.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="secondary" onClick={() => setCartIds([])}>
                Clear cart
              </Button>
              <Button onClick={startCartCheckout}>
                {isLoggedIn ? "Checkout selected books" : "Login to Checkout"}
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Tab Switcher */}
      <section className="rounded-2xl border border-border-default bg-surface-secondary p-2">
        <div className="grid grid-cols-2 gap-2">
          {[
            { key: "books" as const, label: "Books", count: regularBooks.length },
            { key: "flps" as const, label: "FLPs", count: flpBooks.length },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "rounded-xl px-4 py-3 text-left transition-colors",
                activeTab === tab.key
                  ? "bg-surface-primary border border-border-strong shadow-sm"
                  : "border border-transparent hover:bg-surface-hover"
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-body font-semibold text-text-primary">{tab.label}</span>
                <span className="rounded-full border border-border-default bg-surface-secondary px-2.5 py-1 text-[11px] font-semibold text-text-secondary">
                  {tab.count}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tab Content */}
      {activeTab === "books" && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">Books</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              {allBooksFree
                ? "Open any book directly from here while everything is unlocked."
                : "Browse, compare, add to cart, or open a book detail page from the same library surface."}
            </p>
          </div>

          <div className="space-y-5">
            {bookGroups.map((group) => (
              <div key={group.examSlug} className="rounded-2xl border border-border-default bg-surface-secondary overflow-hidden">
                <div className="px-5 py-4 border-b border-border-default flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="text-body font-semibold text-text-primary">{group.exam}</h3>
                    <p className="text-caption text-text-secondary">{group.books.length} books</p>
                  </div>
                  {group.examSlug === targetBook?.examSlug && discountedBundles.find((bundle) => bundle.examSlug === group.examSlug) && (
                    <button
                      onClick={() => {
                        const groupBundle = discountedBundles.find((bundle) => bundle.examSlug === group.examSlug);
                        if (!groupBundle) return;
                        startCheckout(groupBundle.label, groupBundle.price, undefined, groupBundle.id, undefined, undefined, groupBundle.paymentDetails);
                      }}
                      className="inline-flex items-center gap-1 text-body-sm font-semibold text-accent hover:text-accent-hover"
                    >
                      Better value: {discountedBundles.find((bundle) => bundle.examSlug === group.examSlug)?.label}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="p-4 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                  {group.books.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      allBooksFree={allBooksFree}
                      inCart={cartIds.includes(book.id)}
                      isTarget={book.id === initialTargetBookId}
                      onToggleCart={() => toggleCart(book.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "flps" && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">FLPs</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              Full-length papers stay separate from chapter-wise books so the library does not mix two different practice modes.
            </p>
          </div>

          {flpBooks.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
              {flpBooks.map((book) => (
                <FlpCard
                  key={book.id}
                  book={book}
                  allBooksFree={allBooksFree}
                  isTarget={book.id === initialTargetBookId}
                  isLoggedIn={isLoggedIn}
                  inCart={cartIds.includes(book.id)}
                  onToggleCart={() => toggleCart(book.id)}
                  onPurchase={() => startCheckout(book.name, book.price, book.id, undefined, undefined, undefined, book.paymentDetails)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 text-center">
              <p className="text-body font-semibold text-text-primary">No FLPs available</p>
              <p className="mt-2 text-body-sm text-text-secondary">
                Add mock tests to the catalog and they will appear here automatically.
              </p>
            </div>
          )}
        </section>
      )}

      {!allBooksFree && (
        <PurchaseModal
          open={modal.open}
          onClose={() => setModal((current) => ({ ...current, open: false }))}
          onSuccess={handlePurchaseSuccess}
          itemName={modal.itemName}
          price={modal.price}
          bookId={modal.bookId}
          bookIds={modal.bookIds}
          bookItems={modal.bookItems}
          bundleType={modal.bundleType}
          bankDetails={modal.bankDetailsOverride ?? bankDetails}
        />
      )}
    </div>
  );
}

function getExamAccent(examSlug: string) {
  switch (examSlug) {
    case "mdcat":
      return "#1152d4";
    case "ecat":
      return "#0f8f6f";
    case "net":
      return "#c97416";
    default:
      return "#1152d4";
  }
}

function isNotesLikeBook(book: Pick<BookItem, "type" | "noteCount" | "name">) {
  return book.type === "NOTES" || (book.noteCount ?? 0) > 0 || /\bnotes\b/i.test(book.name);
}

function CompactSelectedBookCard({
  book,
}: {
  book: BookItem;
}) {
  const isNotesBook = isNotesLikeBook(book);

  return (
    <div className="rounded-xl border border-border-default bg-surface-primary/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-tertiary">{book.subject}</p>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-secondary text-text-secondary border border-border-default">
              {book.seriesLabel}
            </span>
            {!book.hasAccess && book.hasFreeDemo && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent border border-accent/20">
                Free demo
              </span>
            )}
          </div>
          <h4 className="mt-2 text-body font-semibold text-text-primary">{book.name}</h4>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-text-secondary flex-wrap">
            {isNotesBook ? (
              <span>{book.chapterCount} chapters</span>
            ) : (
              <>
                {book.hasMeaningfulChapterStructure && (
                  <>
                    <span>{book.chapterCount} chapters</span>
                    <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
                  </>
                )}
                <span>{book.totalQuestions.toLocaleString()} MCQs</span>
              </>
            )}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent bg-accent/10 border border-accent/20 rounded-full px-2.5 py-1">
          Included
        </span>
      </div>
    </div>
  );
}

function BookCard({
  book,
  allBooksFree,
  inCart,
  isTarget,
  onToggleCart,
}: {
  book: BookItem;
  allBooksFree: boolean;
  inCart: boolean;
  isTarget: boolean;
  onToggleCart: () => void;
}) {
  const isNotesBook = isNotesLikeBook(book);

  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        isTarget ? "border-accent bg-accent-subtle/10" : "border-border-default bg-surface-primary"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
              {book.subject}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-secondary text-text-secondary border border-border-default">
              {book.seriesLabel}
            </span>
            {isNotesBook && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-info/10 text-info border border-info/20">
                Notes
              </span>
            )}
            {!book.hasAccess && book.hasFreeDemo && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent border border-accent/20">
                Free demo
              </span>
            )}
          </div>
          <h3 className="text-body font-semibold text-text-primary">{book.name}</h3>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-text-secondary flex-wrap">
            {isNotesBook ? (
              <>
                <span>{book.chapterCount} chapters</span>
                {(book.noteCount ?? 0) > 0 && (
                  <>
                    <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
                    <span>{(book.noteCount ?? 0).toLocaleString()} note units</span>
                  </>
                )}
              </>
            ) : (
              <>
                {book.hasMeaningfulChapterStructure && (
                  <>
                    <span>{book.chapterCount} chapters</span>
                    <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
                  </>
                )}
                <span>{book.totalQuestions.toLocaleString()} MCQs</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {book.hasAccess ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
              <Check className="h-3.5 w-3.5" /> Owned
            </span>
          ) : book.pending ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-warning">
              <Clock className="h-3.5 w-3.5" /> Pending
            </span>
          ) : allBooksFree ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
              Open now
            </span>
          ) : (
            <div className="text-right">
              <div className="inline-flex items-center gap-1 text-text-tertiary">
                <Lock className="h-3.5 w-3.5" />
              </div>
              <span className="mt-1 block text-body-sm font-bold text-text-primary">
                Rs. {book.price.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      </div>

      {!isNotesBook && book.hasAccess && book.attempted > 0 ? (
        <div className="mt-3 pt-3 border-t border-border-default/60 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="text-text-secondary">
              {Math.round((book.attempted / book.totalQuestions) * 100)}% done
            </span>
            {book.accuracy !== null && <span className="text-text-primary">{book.accuracy}% accuracy</span>}
          </div>
          <ProgressBar value={book.attempted} max={book.totalQuestions} className="h-1.5" />
          <div className="flex items-center justify-end">
            <Link href={`/books/${book.id}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-primary">
              Open Book <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-3 pt-3 border-t border-border-default/60 space-y-3">
          {!book.hasAccess && !book.pending && !allBooksFree ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={inCart ? "primary" : "secondary"}
                onClick={onToggleCart}
                className="flex-1"
              >
                {inCart ? (
                  <>
                    <X className="h-4 w-4" />
                    Remove
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    Add to cart
                  </>
                )}
              </Button>
              <Link href={`/books/${book.id}`} className="inline-flex flex-1 items-center justify-center gap-1 h-8 px-3 rounded-md border border-border-strong bg-transparent text-text-primary text-body-sm font-medium hover:bg-surface-hover transition-colors">
                {isNotesBook ? "Preview" : "Explore"} <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-end">
              <Link href={`/books/${book.id}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-primary">
                {book.hasAccess || allBooksFree
                  ? (isNotesBook ? "Read notes" : "Open book")
                  : (isNotesBook ? "Preview" : "Explore")} <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          {!book.hasAccess && !book.pending && !allBooksFree && (
            <p className="text-[11px] text-text-tertiary">
              {isNotesBook
                ? "Buy this notes book separately and open the digital reader."
                : book.hasFreeDemo
                  ? "Free demo available in book details."
                  : "Buy single book without taking the full pack."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function FlpCard({
  book,
  allBooksFree,
  isTarget,
  isLoggedIn,
  onPurchase,
  inCart,
  onToggleCart,
}: {
  book: BookItem;
  allBooksFree: boolean;
  isTarget: boolean;
  isLoggedIn: boolean;
  onPurchase: () => void;
  inCart: boolean;
  onToggleCart: () => void;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5",
        isTarget ? "border-accent bg-accent-subtle/10" : "border-border-default bg-surface-secondary"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
              {book.exam}
            </span>
            <span className="rounded-full border border-border-default px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
              FLP
            </span>
          </div>
          <h3 className="mt-3 text-lg font-bold text-text-primary">{book.name}</h3>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-text-secondary flex-wrap">
            <span>{book.totalQuestions.toLocaleString()} MCQs</span>
            <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
            <span>{book.chapterCount} sections</span>
          </div>
        </div>

        {book.hasAccess ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
            <Check className="h-3.5 w-3.5" /> Owned
          </span>
        ) : book.pending ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-warning">
            <Clock className="h-3.5 w-3.5" /> Pending
          </span>
        ) : allBooksFree ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
            Open now
          </span>
        ) : (
          <div className="text-right">
            <div className="inline-flex items-center gap-1 text-text-tertiary">
              <Lock className="h-3.5 w-3.5" />
            </div>
            <span className="mt-1 block text-body-sm font-bold text-text-primary">
              Rs. {book.price.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-border-default/60">
        {book.hasAccess ? (
          <Link
            href={`/mock-tests/${book.id}`}
            className="inline-flex w-full items-center justify-center gap-2 h-10 rounded-lg bg-accent text-white font-semibold hover:bg-accent-hover transition-colors"
          >
            Open FLP
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : book.pending ? (
          <div className="inline-flex w-full items-center justify-center gap-2 h-10 rounded-lg border border-border-default bg-surface-primary text-text-secondary font-semibold">
            <Clock className="h-4 w-4" />
            Purchase pending
          </div>
        ) : allBooksFree ? (
          <Link
            href={`/mock-tests/${book.id}`}
            className="inline-flex w-full items-center justify-center gap-2 h-10 rounded-lg bg-accent text-white font-semibold hover:bg-accent-hover transition-colors"
          >
            Open FLP
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Button
                variant={inCart ? "primary" : "secondary"}
                onClick={onToggleCart}
                className="flex-1"
              >
                {inCart ? (
                  <>
                    <X className="h-4 w-4" />
                    Remove
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </Button>
              <Button className="flex-1" onClick={onPurchase}>
                {isLoggedIn ? "Unlock FLP" : "Login to Unlock"}
              </Button>
            </div>
            <Link
              href={`/mock-tests/${book.id}`}
              className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-border-strong bg-transparent px-3 py-2 text-body-sm font-medium text-text-primary hover:bg-surface-hover transition-colors"
            >
              Explore <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
