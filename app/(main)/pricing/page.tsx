"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import { Loader2, Crown, BookOpen, Check, Clock, Sparkles, ArrowUpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";

interface BookPricing {
  id: string;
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
  examSlug: string | null;
  owned: boolean;
  pending: boolean;
}

interface PricingData {
  books: BookPricing[];
  bundles: BundlePricing[];
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
}

export default function PricingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetBookId = searchParams.get("bookId");

  const [data, setData] = useState<PricingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{
    open: boolean;
    itemName: string;
    price: number;
    bookId?: string;
    bundleType?: string;
  }>({ open: false, itemName: "", price: 0 });

  useEffect(() => {
    fetch("/api/pricing")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch((err) => console.error("[PricingPage] fetch failed:", err))
      .finally(() => setLoading(false));
  }, []);

  // Count how many unowned MDCAT books exist for upsell
  const mdcatUpsell = useMemo(() => {
    if (!data) return null;
    const mdcatBooks = data.books.filter((b) => b.examSlug === "mdcat" && !b.owned);
    const mdcatBundle = data.bundles.find((b) => b.id === "MDCAT_BUNDLE");
    if (mdcatBooks.length >= 2 && mdcatBundle && !mdcatBundle.owned) {
      const individualTotal = mdcatBooks.reduce((s, b) => s + b.price, 0);
      const savings = individualTotal - mdcatBundle.price;
      if (savings > 0) return { count: mdcatBooks.length, savings, bundlePrice: mdcatBundle.price };
    }
    return null;
  }, [data]);

  // Sort books to put target book at top
  const sortedBooks = useMemo(() => {
    if (!data) return [];
    if (!targetBookId) return data.books;
    
    return [...data.books].sort((a, b) => {
      if (a.id === targetBookId) return -1;
      if (b.id === targetBookId) return 1;
      return 0;
    });
  }, [data, targetBookId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20">
        <p className="text-body text-text-secondary">Failed to load pricing.</p>
      </div>
    );
  }

  const openModal = (itemName: string, price: number, bookId?: string, bundleType?: string) => {
    setModal({ open: true, itemName, price, bookId, bundleType });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-h1 text-text-primary">Pricing</h1>
        <p className="text-body text-text-secondary mt-1">Unlock books to access all chapters and MCQs</p>
      </div>

      {/* Bundles */}
      <div>
        <h2 className="text-h3 text-text-primary mb-4">Bundles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.bundles.map((bundle) => {
            const isBestValue = bundle.id === "FULL_ACCESS";
            return (
              <div
                key={bundle.id}
                className={cn(
                  "relative flex flex-col p-5 rounded-lg border-2 transition-all",
                  isBestValue
                    ? "border-accent bg-accent-subtle/20"
                    : "border-border-default bg-surface-secondary"
                )}
              >
                {isBestValue && (
                  <div className="absolute -top-3 left-4">
                    <Badge variant="accent" className="px-2.5 py-1">
                      <Sparkles className="h-3 w-3 mr-1" />
                      BEST VALUE
                    </Badge>
                  </div>
                )}

                <div className="flex items-center gap-2 mb-2">
                  <Crown className="h-5 w-5 text-accent" />
                  <h3 className="text-body font-bold text-text-primary">{bundle.label}</h3>
                </div>

                <p className="text-body-sm text-text-secondary mb-4">{bundle.description}</p>

                <div className="mt-auto">
                  <p className="text-h2 font-bold text-text-primary">
                    Rs. {bundle.price.toLocaleString()}
                    <span className="text-body-sm font-normal text-text-tertiary"> / year</span>
                  </p>

                    <div className="mt-3">
                      {bundle.owned ? (
                        <div className="flex items-center gap-1.5 text-success text-body-sm font-medium">
                          <Check className="h-4 w-4" /> Active
                        </div>
                      ) : bundle.pending ? (
                        <div className="flex items-center gap-1.5 text-warning text-body-sm font-medium">
                          <Clock className="h-4 w-4" /> Pending Review
                        </div>
                      ) : !session ? (
                        <Button
                          onClick={() => router.push("/login?callbackUrl=/pricing")}
                          className="w-full"
                          variant={isBestValue ? "primary" : "secondary"}
                        >
                          Buy Now
                        </Button>
                      ) : (
                        <Button
                          onClick={() => openModal(bundle.label, bundle.price, undefined, bundle.id)}
                          className="w-full"
                          variant={isBestValue ? "primary" : "secondary"}
                        >
                          Buy Bundle
                        </Button>
                      )}
                    </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upsell banner */}
      {mdcatUpsell && (
        <div className="p-4 rounded-lg bg-accent-subtle border border-accent/20">
          <p className="text-body font-medium text-accent">
            Buying {mdcatUpsell.count} MDCAT books individually? Save Rs.{" "}
            {mdcatUpsell.savings.toLocaleString()} with the MDCAT Bundle at Rs.{" "}
            {mdcatUpsell.bundlePrice.toLocaleString()}!
          </p>
        </div>
      )}

      {/* Individual Books */}
      {sortedBooks.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-4">Individual Books</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedBooks.map((book) => {
              const isTarget = book.id === targetBookId;
              return (
                <div
                  key={book.id}
                  className={cn(
                    "flex flex-col p-4 rounded-lg border transition-all",
                    isTarget 
                      ? "border-accent ring-1 ring-accent bg-accent-subtle/10" 
                      : "border-border-default bg-surface-secondary"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="neutral">{book.exam}</Badge>
                      <Badge variant="neutral">{book.subject}</Badge>
                    </div>
                    {isTarget && (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-accent uppercase tracking-wider">
                        <ArrowUpCircle className="h-3 w-3" />
                        Selected
                      </div>
                    )}
                  </div>

                  <h3 className="text-body font-semibold text-text-primary line-clamp-2 mb-2">
                    {book.name}
                  </h3>

                  <div className="mt-auto">
                    <p className="text-h3 font-bold text-text-primary mb-3">
                      Rs. {book.price.toLocaleString()}
                    </p>

                    {book.owned ? (
                      <div className="flex items-center gap-1.5 text-success text-body-sm font-medium">
                        <Check className="h-4 w-4" /> Owned
                      </div>
                    ) : book.pending ? (
                      <div className="flex items-center gap-1.5 text-warning text-body-sm font-medium">
                        <Clock className="h-4 w-4" /> Pending Review
                      </div>
                    ) : !session ? (
                      <Button
                        onClick={() => router.push(`/login?callbackUrl=/pricing?bookId=${book.id}`)}
                        variant="secondary"
                        size="sm"
                        className="w-full"
                      >
                        Buy Now
                      </Button>
                    ) : (
                      <Button
                        onClick={() => openModal(book.name, book.price, book.id)}
                        variant={isTarget ? "primary" : "secondary"}
                        size="sm"
                        className="w-full"
                      >
                        <BookOpen className="h-4 w-4" />
                        Buy Book
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <PurchaseModal
        open={modal.open}
        onClose={() => setModal({ ...modal, open: false })}
        itemName={modal.itemName}
        price={modal.price}
        bookId={modal.bookId}
        bundleType={modal.bundleType}
        bankDetails={data.bankDetails}
      />

      <a
        href="https://wa.me/923058216069?text=Hi%2C%20I%20have%20a%20question%20about%20MCQ360%20pricing."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 bg-[#25D366] text-white rounded-full shadow-lg hover:bg-[#20BA5A] transition-all hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
        <span className="text-sm font-semibold hidden sm:inline">Chat on WhatsApp</span>
      </a>
    </div>
  );
}
