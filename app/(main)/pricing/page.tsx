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
                          Sign In to Buy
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
                        Sign In to Buy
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
    </div>
  );
}
