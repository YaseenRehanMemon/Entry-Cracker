"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProgressBar from "@/components/ui/ProgressBar";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import { ArrowRight, BookOpen, Check, Clock, Lock, MoveRight, ShoppingCart, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BookItem {
  id: string;
  name: string;
  slug?: string;
  subject: string;
  exam: string;
  examSlug: string;
  chapterCount: number;
  totalQuestions: number;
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
  description: string;
  examSlug: string | null;
  price: number;
  originalPrice: number;
  bookCount: number;
  questionCount: number;
  includedBookIds: string[];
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
  isLoggedIn,
  initialSelectedExam,
  initialTargetBookId,
  initialTargetBookIds = [],
  initialTargetBundleType,
  initialTargetOffer,
  initialOpenCheckout = false,
}: LibraryGridProps) {
  const router = useRouter();
  const initialExamFromIntent =
    bundles.find((bundle) => bundle.id === initialTargetBundleType)?.examSlug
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
    ?? bundles[0]?.examSlug
    ?? "mdcat";
  const [selectedExam, setSelectedExam] = useState<string>(
    bundles.some((bundle) => bundle.examSlug === initialExamFromIntent)
      ? initialExamFromIntent
      : (bundles[0]?.examSlug ?? "mdcat")
  );
  const [cartIds, setCartIds] = useState<string[]>(initialTargetBookIds);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [bundleDetailsOpen, setBundleDetailsOpen] = useState<string | null>(initialTargetBundleType ?? null);
  const [modal, setModal] = useState<{
    open: boolean;
    itemName: string;
    price: number;
    bookId?: string;
    bookIds?: string[];
    bookItems?: Array<{ id: string; name: string; price: number }>;
    bundleType?: string;
  }>({ open: false, itemName: "", price: 0 });
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const hasAutoOpenedCheckoutRef = useRef(false);

  const selectedBundle = bundles.find((bundle) => bundle.examSlug === selectedExam) ?? bundles[0] ?? null;
  const selectedBooks = useMemo(
    () =>
      books
        .filter((book) => selectedBundle?.includedBookIds.includes(book.id))
        .sort((a, b) => {
          if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
          if (a.pending !== b.pending) return a.pending ? -1 : 1;
          if (b.totalQuestions !== a.totalQuestions) return b.totalQuestions - a.totalQuestions;
          return a.name.localeCompare(b.name);
        }),
    [books, selectedBundle]
  );
  const selectedAttempted = selectedBooks.reduce((sum, book) => sum + book.attempted, 0);
  const selectedQuestions = selectedBooks.reduce((sum, book) => sum + book.totalQuestions, 0);
  const progressPct = selectedQuestions > 0 ? Math.round((selectedAttempted / selectedQuestions) * 100) : 0;
  const accent = getExamAccent(selectedExam);
  const targetBook = books.find((book) => book.id === initialTargetBookId) ?? null;
  const targetBundle = bundles.find((bundle) => bundle.id === initialTargetBundleType) ?? null;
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
    ? bundles.find((bundle) => bundle.examSlug === cartExamSlug) ?? null
    : null;

  const bookGroups = useMemo(() => {
    const byExam = new Map<string, { exam: string; examSlug: string; books: BookItem[] }>();

    for (const book of books) {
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
  }, [books, initialSelectedExam, initialTargetBookId]);

  if (books.length === 0) {
    return (
      <div className="text-center py-16">
        <BookOpen className="h-12 w-12 text-text-tertiary mx-auto mb-4" strokeWidth={1.5} />
        <p className="text-body font-medium text-text-primary">No books available</p>
      </div>
    );
  }

  const openModal = (
    itemName: string,
    price: number,
    bookId?: string,
    bundleType?: string,
    bookIds?: string[],
    bookItems?: Array<{ id: string; name: string; price: number }>
  ) => {
    setModal({ open: true, itemName, price, bookId, bundleType, bookIds, bookItems });
  };

  const startCheckout = (
    itemName: string,
    price: number,
    bookId?: string,
    bundleType?: string,
    bookIds?: string[],
    bookItems?: Array<{ id: string; name: string; price: number }>
  ) => {
    if (!isLoggedIn) {
      const callback = bookIds && bookIds.length > 0
        ? `/library?bookIds=${bookIds.join(",")}`
        : bundleType
          ? `/library?bundleType=${bundleType}${bookId ? `&bookId=${bookId}` : ""}`
          : `/library?bookId=${bookId ?? ""}`;
      router.push(`/login?callbackUrl=${encodeURIComponent(callback)}`);
      return;
    }

    openModal(itemName, price, bookId, bundleType, bookIds, bookItems);
  };

  const toggleCart = (bookId: string) => {
    setCartIds((prev) => (
      prev.includes(bookId)
        ? prev.filter((id) => id !== bookId)
        : [...prev, bookId]
    ));
    setCheckoutMessage(null);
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

  useEffect(() => {
    if (!initialOpenCheckout || !isLoggedIn || hasAutoOpenedCheckoutRef.current) return;

    if (initialTargetBookIds.length > 0) {
      const initialCartBooks = books.filter((book) => initialTargetBookIds.includes(book.id));
      if (initialCartBooks.length > 0) {
        hasAutoOpenedCheckoutRef.current = true;
        openModal(
          initialCartBooks.length === 1 ? initialCartBooks[0].name : `${initialCartBooks.length} selected books`,
          initialCartBooks.reduce((sum, book) => sum + book.price, 0),
          undefined,
          undefined,
          initialCartBooks.map((book) => book.id),
          initialCartBooks.map((book) => ({ id: book.id, name: book.name, price: book.price }))
        );
        return;
      }
    }

    if (initialTargetOffer === "FULL_ACCESS") {
      hasAutoOpenedCheckoutRef.current = true;
      openModal("Full Access", fullAccess.price, undefined, "FULL_ACCESS");
      return;
    }

    if (targetBundle) {
      hasAutoOpenedCheckoutRef.current = true;
      openModal(targetBundle.label, targetBundle.price, undefined, targetBundle.id);
      return;
    }

    if (targetBook) {
      hasAutoOpenedCheckoutRef.current = true;
      openModal(targetBook.name, targetBook.price, targetBook.id);
    }
  }, [
    books,
    fullAccess.price,
    initialOpenCheckout,
    initialTargetBookIds,
    initialTargetOffer,
    isLoggedIn,
    targetBook,
    targetBundle,
  ]);

  return (
    <div className="space-y-6">
      {checkoutMessage && (
        <div className="rounded-2xl border border-success/25 bg-success-bg px-5 py-4">
          <p className="text-body font-semibold text-text-primary">Thank you for your order.</p>
          <p className="text-body-sm text-text-secondary mt-1">{checkoutMessage}</p>
        </div>
      )}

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
              Rs. {fullAccess.price.toLocaleString()}
            </p>
            <p className="text-body-sm text-text-secondary mt-2">
              Save Rs. {(fullAccess.originalPrice - fullAccess.price).toLocaleString()} against buying books separately.
            </p>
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

      {bundles.length > 0 && selectedBundle && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">Choose an Exam Pack</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              Packs stay above single-book buying because they reduce repeated purchase friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {bundles.map((bundle) => {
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
                      {bundle.examSlug?.toUpperCase()}
                    </p>
                    <span className={cn(
                      "inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em]",
                      selected ? "text-text-primary" : "text-text-tertiary"
                    )}>
                      {selected ? "Selected" : "Tap to view"}
                      <MoveRight className="h-3 w-3" />
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mt-2">{bundle.examSlug?.toUpperCase()}</h3>
                  <p className="text-caption mt-2">{bundle.bookCount} books • {bundle.questionCount.toLocaleString()} MCQs</p>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-caption text-text-tertiary line-through">
                      Rs. {bundle.originalPrice.toLocaleString()}
                    </span>
                    <span className="text-xl font-black" style={{ color: selected ? bundleAccent : undefined }}>
                      Rs. {bundle.price.toLocaleString()}
                    </span>
                  </div>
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
                  {selectedBundle.examSlug?.toUpperCase()} pack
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
                  Rs. {selectedBundle.price.toLocaleString()}
                </p>
                <p className="text-body-sm text-text-secondary mt-2">
                  Save Rs. {(selectedBundle.originalPrice - selectedBundle.price).toLocaleString()}
                </p>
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
                    onClick={() => startCheckout(selectedBundle.label, selectedBundle.price, undefined, selectedBundle.id)}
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

      {cartBooks.length > 0 && (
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
              {cartExamBundle && cartExamBundle.price <= cartTotal && (
                <p className="text-body-sm text-accent mt-2">
                  Better value available: {cartExamBundle.label} for Rs. {cartExamBundle.price.toLocaleString()}.
                </p>
              )}
              {fullAccess.price <= cartTotal && (
                <p className="text-body-sm text-accent mt-1">
                  Full Access is also cheaper at Rs. {fullAccess.price.toLocaleString()}.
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

      <section className="space-y-4">
        <div>
          <h2 className="text-h3 text-text-primary">Books</h2>
          <p className="text-body-sm text-text-secondary mt-1">
            Browse, compare, add to cart, or open a book detail page from the same library surface.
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
                {group.examSlug === targetBook?.examSlug && bundles.find((bundle) => bundle.examSlug === group.examSlug) && (
                  <button
                    onClick={() => {
                      const groupBundle = bundles.find((bundle) => bundle.examSlug === group.examSlug);
                      if (!groupBundle) return;
                      startCheckout(groupBundle.label, groupBundle.price, undefined, groupBundle.id);
                    }}
                    className="inline-flex items-center gap-1 text-body-sm font-semibold text-accent hover:text-accent-hover"
                  >
                    Better value: {bundles.find((bundle) => bundle.examSlug === group.examSlug)?.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="p-4 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                {group.books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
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
        bankDetails={bankDetails}
      />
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

function CompactSelectedBookCard({
  book,
}: {
  book: BookItem;
}) {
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
            {book.hasMeaningfulChapterStructure && (
              <>
                <span>{book.chapterCount} chapters</span>
                <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
              </>
            )}
            <span>{book.totalQuestions.toLocaleString()} MCQs</span>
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
  inCart,
  isTarget,
  onToggleCart,
}: {
  book: BookItem;
  inCart: boolean;
  isTarget: boolean;
  onToggleCart: () => void;
}) {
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
            {!book.hasAccess && book.hasFreeDemo && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent border border-accent/20">
                Free demo
              </span>
            )}
          </div>
          <h3 className="text-body font-semibold text-text-primary">{book.name}</h3>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-text-secondary flex-wrap">
            {book.hasMeaningfulChapterStructure && (
              <>
                <span>{book.chapterCount} chapters</span>
                <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
              </>
            )}
            <span>{book.totalQuestions.toLocaleString()} MCQs</span>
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

      {book.hasAccess && book.attempted > 0 ? (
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
          {!book.hasAccess && !book.pending ? (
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
                Explore <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-end">
              <Link href={`/books/${book.id}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-primary">
                {book.hasAccess ? "Continue" : "Explore"} <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          {!book.hasAccess && !book.pending && (
            <p className="text-[11px] text-text-tertiary">
              {book.hasFreeDemo ? "Free demo available in book details." : "Buy single book without taking the full pack."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
