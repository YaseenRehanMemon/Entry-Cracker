"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";
import { Loader2, Crown, Check, Clock, ArrowRight, Layers3, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookPricing {
  id: string;
  slug: string;
  name: string;
  price: number;
  subject: string;
  exam: string;
  examSlug: string;
  owned: boolean;
  pending: boolean;
}

interface BundlePricing {
  id: string;
  label: string;
  description: string;
  price: number;
  originalPrice: number;
  examSlug: string | null;
  includedBooks: Array<{
    id: string;
    slug: string;
    name: string;
    exam: string;
    subject: string;
  }>;
  owned: boolean;
  pending: boolean;
}

interface PricingData {
  books: BookPricing[];
  bundles: BundlePricing[];
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
}

function PricingPageContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const preferredExamSlug = session?.user?.academicGoals?.[0]?.toLowerCase() ?? null;
  const source = searchParams.get("source");
  const targetBookId = searchParams.get("bookId");
  const targetBookIds = searchParams.get("bookIds");
  const targetBundleType = searchParams.get("bundleType");
  const targetOffer = searchParams.get("offer");
  const initialCartIds = useMemo(
    () => (targetBookIds ? targetBookIds.split(",").filter(Boolean) : []),
    [targetBookIds]
  );

  const [data, setData] = useState<PricingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [cartIds, setCartIds] = useState<string[]>(initialCartIds);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [bundleDetailsOpen, setBundleDetailsOpen] = useState<string | null>(null);
  const [modal, setModal] = useState<{
    open: boolean;
    itemName: string;
    price: number;
    bookId?: string;
    bookIds?: string[];
    bookItems?: Array<{ id: string; name: string; price: number }>;
    bundleType?: string;
  }>({ open: false, itemName: "", price: 0 });

  async function loadPricing() {
    setLoading(true);
    try {
      const response = await fetch("/api/pricing");
      const payload = await response.json();
      setData(payload);
    } catch (err) {
      console.error("[PricingPage] fetch failed:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPricing();
  }, []);

  const selectedBook = useMemo(
    () => data?.books.find((book) => book.id === targetBookId) ?? null,
    [data, targetBookId]
  );
  const fullAccessBundle = useMemo(
    () => data?.bundles.find((bundle) => bundle.id === "FULL_ACCESS") ?? null,
    [data]
  );
  const selectedExamBundle = useMemo(() => {
    if (!data) return null;
    if (targetBundleType) {
      return data.bundles.find((bundle) => bundle.id === targetBundleType) ?? null;
    }
    if (selectedBook) {
      return data.bundles.find((bundle) => bundle.examSlug === selectedBook.examSlug) ?? null;
    }
    if (preferredExamSlug) {
      return data.bundles.find((bundle) => bundle.examSlug === preferredExamSlug) ?? null;
    }
    return null;
  }, [data, preferredExamSlug, selectedBook, targetBundleType]);

  const examBundles = useMemo(() => {
    if (!data) return [];
    return data.bundles
      .filter((bundle) => bundle.id !== "FULL_ACCESS")
      .sort((a, b) => {
        const aPreferred = a.examSlug === preferredExamSlug ? 1 : 0;
        const bPreferred = b.examSlug === preferredExamSlug ? 1 : 0;
        if (aPreferred !== bPreferred) return bPreferred - aPreferred;
        return b.price - a.price;
      });
  }, [data, preferredExamSlug]);

  const cartBooks = useMemo(
    () => (data ? data.books.filter((book) => cartIds.includes(book.id)) : []),
    [data, cartIds]
  );
  const cartTotal = cartBooks.reduce((sum, book) => sum + book.price, 0);
  const cartExamSlug = cartBooks.length > 0 && cartBooks.every((book) => book.examSlug === cartBooks[0].examSlug)
    ? cartBooks[0].examSlug
    : null;
  const cartExamBundle = cartExamSlug
    ? examBundles.find((bundle) => bundle.examSlug === cartExamSlug) ?? null
    : null;

  const bookGroups = useMemo(() => {
    if (!data) return [];
    const byExam = new Map<string, { exam: string; examSlug: string; books: BookPricing[] }>();

    for (const book of data.books) {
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
          if (a.id === targetBookId) return -1;
          if (b.id === targetBookId) return 1;
          if (a.owned !== b.owned) return a.owned ? -1 : 1;
          return a.name.localeCompare(b.name);
        }),
      }))
      .sort((a, b) => {
        const aPreferred = a.examSlug === preferredExamSlug ? 1 : 0;
        const bPreferred = b.examSlug === preferredExamSlug ? 1 : 0;
        if (aPreferred !== bPreferred) return bPreferred - aPreferred;
        return a.exam.localeCompare(b.exam);
      });
  }, [data, targetBookId, preferredExamSlug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!data || !fullAccessBundle) {
    return (
      <div className="text-center py-20">
        <p className="text-body text-text-secondary">Failed to load pricing.</p>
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
    if (!session) {
      const callback = bookIds && bookIds.length > 0
        ? `/pricing?bookIds=${bookIds.join(",")}`
        : bundleType
        ? `/pricing?bundleType=${bundleType}${bookId ? `&bookId=${bookId}` : ""}`
        : `/pricing?bookId=${bookId ?? ""}`;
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

  const highlightFullAccess =
    targetOffer === "FULL_ACCESS" || (!selectedBook && !selectedExamBundle);
  const isFocusedLibraryEntry = source === "library" && Boolean(targetBundleType || targetBookId);

  const handlePurchaseSuccess = async () => {
    const purchasedCount = modal.bookIds?.length ?? (modal.bookId || modal.bundleType ? 1 : 0);

    setCartIds((prev) => prev.filter((id) => !(modal.bookIds ?? []).includes(id)));
    setCheckoutMessage(
      purchasedCount > 1
        ? `Thank you. Your ${purchasedCount} selected books are now pending review. Our team will verify the payment and resolve it quickly.`
        : "Thank you. Your purchase is pending review. Our team will verify the payment and resolve it quickly."
    );
    await loadPricing();
  };

  return (
    <div className="space-y-8">
      {checkoutMessage && (
        <div className="rounded-2xl border border-success/25 bg-success-bg px-5 py-4">
          <p className="text-body font-semibold text-text-primary">Thank you for your order.</p>
          <p className="text-body-sm text-text-secondary mt-1">{checkoutMessage}</p>
        </div>
      )}

      {!isFocusedLibraryEntry && (
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="text-h1 text-text-primary">Choose Access</h1>
            <p className="text-body text-text-secondary mt-1">
              Higher-value options come first. Individual books stay available lower in the page.
            </p>
          </div>
          {selectedBook ? (
            <div className="rounded-xl border border-border-default bg-surface-secondary px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Selected book</p>
              <p className="text-body font-semibold text-text-primary mt-1">{selectedBook.name}</p>
            </div>
          ) : (
            <WhatsAppHelpLink
              message="Hi, I need help choosing the right MCQ360 plan."
              label="Need help choosing a plan?"
              description="Ask on WhatsApp"
            />
          )}
        </div>
      )}

      <section
        className={cn(
          "rounded-2xl border p-6 bg-surface-secondary",
          highlightFullAccess ? "border-border-strong" : "border-border-default"
        )}
      >
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border-default bg-surface-primary text-[11px] font-bold uppercase tracking-[0.22em] text-text-secondary">
              <Crown className="h-3.5 w-3.5" />
              Primary offer
            </div>
            <h2 className="text-3xl font-black text-text-primary mt-4">Full Access</h2>
            <p className="text-body text-text-secondary mt-3">
              This is the default recommendation because it removes repeated purchase decisions and gives the user the cleanest route back into practice.
            </p>

            {selectedBook && (
              <div className="mt-4 rounded-xl border border-border-default bg-surface-primary/70 px-4 py-3">
                <p className="text-body-sm text-text-secondary">
                  Here for <span className="font-semibold text-text-primary">{selectedBook.name}</span>? You can still buy that single book below, but Full Access is the faster long-term path.
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3 text-body-sm text-text-secondary">
              <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-primary border border-border-default">
                <Layers3 className="h-4 w-4 text-accent" />
                All exams
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-primary border border-border-default">
                <BookOpen className="h-4 w-4 text-accent" />
                All books
              </span>
            </div>
          </div>

          <div className="w-full max-w-sm rounded-2xl border border-border-default bg-surface-primary p-5">
            <p className="text-caption text-text-tertiary line-through">
              Rs. {fullAccessBundle.originalPrice.toLocaleString()}
            </p>
            <p className="text-4xl font-black text-text-primary">
              Rs. {fullAccessBundle.price.toLocaleString()}
            </p>
            <p className="text-body-sm text-text-secondary mt-2">
              {fullAccessBundle.description} Save Rs. {(fullAccessBundle.originalPrice - fullAccessBundle.price).toLocaleString()}.
            </p>

            <div className="mt-5">
              {fullAccessBundle.owned ? (
                <div className="flex items-center gap-1.5 text-success text-body-sm font-medium">
                  <Check className="h-4 w-4" /> Active
                </div>
              ) : fullAccessBundle.pending ? (
                <div className="flex items-center gap-1.5 text-warning text-body-sm font-medium">
                  <Clock className="h-4 w-4" /> Pending Review
                </div>
              ) : (
                <Button
                  onClick={() => startCheckout(fullAccessBundle.label, fullAccessBundle.price, undefined, fullAccessBundle.id)}
                  className="w-full"
                >
                  Unlock Full Access
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {examBundles.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">Exam Packs</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              These come before individual books because they are the next best purchase step after Full Access.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {examBundles.map((bundle) => {
              const isFocused = bundle.id === selectedExamBundle?.id;
              const showBundleDetails = bundleDetailsOpen === bundle.id;

              return (
                <div
                  key={bundle.id}
                  className={cn(
                    "rounded-2xl border p-5 flex flex-col",
                    isFocused ? "border-border-strong bg-surface-primary" : "border-border-default bg-surface-secondary"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                        {(bundle.examSlug ?? "all").toUpperCase()}
                      </p>
                      <h3 className="text-xl font-bold text-text-primary mt-1">{bundle.label}</h3>
                    </div>
                    <span className="text-caption text-text-tertiary line-through">
                      Rs. {bundle.originalPrice.toLocaleString()}
                    </span>
                    <span className="text-xl font-black text-text-primary">
                      Rs. {bundle.price.toLocaleString()}
                    </span>
                  </div>

                  <p className="text-body-sm text-text-secondary mt-3 min-h-[3.5rem]">{bundle.description}</p>

                  <button
                    type="button"
                    onClick={() =>
                      setBundleDetailsOpen((current) => (current === bundle.id ? null : bundle.id))
                    }
                    className="mt-4 inline-flex items-center gap-2 text-body-sm font-semibold text-accent hover:text-accent-hover transition-colors cursor-pointer self-start"
                  >
                    {showBundleDetails ? "Hide what’s included" : "See what’s included"}
                    <ArrowRight
                      className={cn("h-3.5 w-3.5 transition-transform", showBundleDetails && "rotate-90")}
                    />
                  </button>

                  {showBundleDetails && (
                    <div className="mt-4 rounded-xl border border-border-default bg-surface-primary/70 p-4">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                          Included in {bundle.label}
                        </p>
                        <span className="text-caption text-text-secondary">
                          {bundle.includedBooks.length} items
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2">
                        {bundle.includedBooks.map((includedBook) => (
                          <div
                            key={includedBook.id}
                            className="rounded-lg border border-border-default bg-surface-secondary px-3 py-2"
                          >
                            <p className="text-body-sm font-medium text-text-primary">
                              {includedBook.name}
                            </p>
                            <p className="text-caption text-text-secondary mt-0.5">
                              {includedBook.exam} • {includedBook.subject}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedBook && bundle.examSlug === selectedBook.examSlug && (
                    <div className="mt-4 rounded-xl border border-border-default bg-surface-primary/70 px-3 py-2 text-body-sm text-text-secondary">
                      Includes <span className="font-semibold text-text-primary">{selectedBook.name}</span>.
                    </div>
                  )}

                  <div className="mt-auto pt-5">
                    {bundle.owned ? (
                      <div className="flex items-center gap-1.5 text-success text-body-sm font-medium">
                        <Check className="h-4 w-4" /> Active
                      </div>
                    ) : bundle.pending ? (
                      <div className="flex items-center gap-1.5 text-warning text-body-sm font-medium">
                        <Clock className="h-4 w-4" /> Pending Review
                      </div>
                    ) : (
                      <Button
                        onClick={() => startCheckout(bundle.label, bundle.price, undefined, bundle.id)}
                        variant={isFocused ? "primary" : "secondary"}
                        className="w-full"
                      >
                        Buy {bundle.label}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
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
                Pay once for the selected books instead of repeating the book-by-book purchase flow.
              </p>
              {cartExamBundle && cartExamBundle.price <= cartTotal && (
                <p className="text-body-sm text-accent mt-2">
                  Better value available: {cartExamBundle.label} for Rs. {cartExamBundle.price.toLocaleString()}.
                </p>
              )}
              {fullAccessBundle.price <= cartTotal && (
                <p className="text-body-sm text-accent mt-1">
                  Full Access is also cheaper at Rs. {fullAccessBundle.price.toLocaleString()}.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="secondary" onClick={() => setCartIds([])}>
                Clear cart
              </Button>
              <Button onClick={startCartCheckout}>
                {session ? "Checkout selected books" : "Login to Checkout"}
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-h3 text-text-primary">Individual Books</h2>
          <p className="text-body-sm text-text-secondary mt-1">
            Individual titles are still available, but they come after the stronger platform-wide and exam-wide options.
          </p>
        </div>

        <div className="space-y-5">
          {bookGroups.map((group) => (
            <div key={group.examSlug} className="rounded-2xl border border-border-default bg-surface-secondary overflow-hidden">
              <div className="px-5 py-4 border-b border-border-default flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h3 className="text-body font-semibold text-text-primary">{group.exam}</h3>
                  <p className="text-caption text-text-secondary">
                    {group.books.length} books
                  </p>
                </div>
                {group.examSlug === selectedBook?.examSlug && selectedExamBundle && (
                  <div className="text-body-sm text-text-secondary">
                    Better value:
                    <button
                      onClick={() =>
                        startCheckout(selectedExamBundle.label, selectedExamBundle.price, undefined, selectedExamBundle.id)
                      }
                      className="ml-2 inline-flex items-center gap-1 text-accent font-semibold hover:text-accent-hover"
                    >
                      {selectedExamBundle.label}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="p-4 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                {group.books.map((book) => {
                  const isTarget = book.id === targetBookId;

                  return (
                    <div
                      key={book.id}
                      className={cn(
                        "rounded-xl border p-4",
                        isTarget
                          ? "border-accent bg-accent-subtle/10"
                          : "border-border-default bg-surface-primary/50"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge variant="neutral">{book.subject}</Badge>
                        {isTarget && <Badge variant="accent">Selected</Badge>}
                      </div>

                      <h4 className="text-body font-semibold text-text-primary min-h-12">
                        {book.name}
                      </h4>

                      <p className="text-h3 font-bold text-text-primary mt-3">
                        Rs. {book.price.toLocaleString()}
                      </p>

                      <div className="mt-4">
                        {book.owned ? (
                          <div className="flex items-center gap-1.5 text-success text-body-sm font-medium">
                            <Check className="h-4 w-4" /> Owned
                          </div>
                        ) : book.pending ? (
                          <div className="flex items-center gap-1.5 text-warning text-body-sm font-medium">
                            <Clock className="h-4 w-4" /> Pending Review
                          </div>
                        ) : (
                          <Button
                            onClick={() => toggleCart(book.id)}
                            variant={cartIds.includes(book.id) ? "primary" : "secondary"}
                            size="sm"
                            className="w-full"
                          >
                            {cartIds.includes(book.id) ? "Remove from cart" : "Add to cart"}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <PurchaseModal
        open={modal.open}
        onClose={() => setModal({ ...modal, open: false })}
        onSuccess={handlePurchaseSuccess}
        itemName={modal.itemName}
        price={modal.price}
        bookId={modal.bookId}
        bookIds={modal.bookIds}
        bookItems={modal.bookItems}
        bundleType={modal.bundleType}
        bankDetails={data.bankDetails}
      />
    </div>
  );
}

function PricingPageFallback() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="h-6 w-6 animate-spin text-accent" />
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<PricingPageFallback />}>
      <PricingPageContent />
    </Suspense>
  );
}
