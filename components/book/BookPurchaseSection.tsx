"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import { ShoppingCart, ArrowRight, Crown, Sparkles } from "lucide-react";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";

interface BookPurchaseSectionProps {
  bookId: string;
  bookName: string;
  bookPrice: number;
  totalQuestions: number;
  freeDemoCount: number;
  firstFreeChapterId: string | null;
  examName: string;
  examBundleId: string | null;
  isLoggedIn: boolean;
  userId: string | null;
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
}

export default function BookPurchaseSection({
  bookId,
  bookName,
  bookPrice,
  totalQuestions,
  freeDemoCount,
  firstFreeChapterId,
  examName,
  examBundleId,
  isLoggedIn,
  userId,
  bankDetails,
}: BookPurchaseSectionProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);

  const handleBuyBook = () => {
    if (!isLoggedIn) {
      const callback = `/library?bookId=${bookId}&checkout=1`;
      router.push(`/login?callbackUrl=${encodeURIComponent(callback)}`);
      return;
    }
    setModalOpen(true);
  };

  const handleAddToCart = () => {
    router.push(`/library?bookIds=${bookId}`);
  };

  const handlePurchaseSuccess = async () => {
    setModalOpen(false);
    router.refresh();
  };

  return (
    <section className="rounded-2xl border border-accent/20 bg-[linear-gradient(180deg,rgba(19,34,62,0.95),rgba(12,21,38,0.96))] p-5 md:p-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
            {userId ? "Unlock faster" : "Sign in and unlock faster"}
          </p>
          <h2 className="text-2xl font-black text-text-primary mt-3">
            Show the best option first, then let the user fall back to this single book.
          </h2>
          <p className="text-body text-text-secondary mt-3">
            {bookName} has {totalQuestions.toLocaleString()} MCQs.
            {freeDemoCount > 0
              ? ` Start with ${freeDemoCount} free ${freeDemoCount === 1 ? "chapter" : "chapters"} first, then unlock the rest only if the quality feels right.`
              : " This book does not have a free demo chapter, so the page should make the purchase path clear without pretending there is a free start."}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {firstFreeChapterId && userId && (
              <Link
                href={`/books/${bookId}/chapters/${firstFreeChapterId}/practice`}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 transition-colors"
              >
                Start Free Chapter
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            {firstFreeChapterId && !userId && (
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(`/books/${bookId}`)}`}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 transition-colors"
              >
                Sign In to Start Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            <Link
              href={
                userId
                  ? `/library?source=book&bookId=${bookId}&offer=FULL_ACCESS&checkout=1`
                  : `/login?callbackUrl=${encodeURIComponent(`/library?source=book&bookId=${bookId}&offer=FULL_ACCESS&checkout=1`)}`
              }
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-accent text-white font-semibold hover:bg-accent-hover transition-colors"
            >
              <Crown className="h-4 w-4" />
              Unlock Full Access
              <ArrowRight className="h-4 w-4" />
            </Link>

            {examBundleId && (
              <Link
                href={
                  userId
                    ? `/library?source=book&bookId=${bookId}&bundleType=${examBundleId}`
                    : `/login?callbackUrl=${encodeURIComponent(`/library?source=book&bookId=${bookId}&bundleType=${examBundleId}`)}`
                }
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-border-strong text-text-primary hover:bg-surface-hover transition-colors"
              >
                View {examName} Pack
              </Link>
            )}

            {bookPrice > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 h-11 px-4"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </Button>
                <Button
                  onClick={handleBuyBook}
                  className="inline-flex items-center justify-center gap-2 h-11 px-5"
                >
                  <span>Buy This Book</span>
                  <span className="w-px h-4 bg-white/30 mx-1" />
                  <span className="font-bold">Rs. {bookPrice.toLocaleString()}</span>
                </Button>
              </div>
            )}
          </div>

          <WhatsAppHelpLink
            message={`Hi, I need help deciding whether to buy ${bookName} or a bigger MCQ360 plan.`}
            label="Need help before buying?"
            description="Ask on WhatsApp"
            className="mt-5"
          />
        </div>

        <div className="w-full max-w-sm rounded-2xl border border-border-default bg-surface-primary/75 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-tertiary">What opens after purchase</p>
          <div className="mt-4 space-y-3 text-body-sm text-text-secondary">
            {freeDemoCount > 0 && (
              <div className="flex items-start gap-3">
                <Sparkles className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                <span>{freeDemoCount} free {freeDemoCount === 1 ? "chapter is" : "chapters are"} already available before purchase.</span>
              </div>
            )}
            <div className="flex items-start gap-3">
              <Sparkles className="h-4 w-4 text-accent mt-0.5 shrink-0" />
              <span>Practice starts immediately from the book without extra pricing detours.</span>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="h-4 w-4 text-accent mt-0.5 shrink-0" />
              <span>Full Access and exam packs stay visible as better-value alternatives.</span>
            </div>
          </div>
        </div>
      </div>

      <PurchaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handlePurchaseSuccess}
        itemName={bookName}
        price={bookPrice}
        bookId={bookId}
        bankDetails={bankDetails}
      />
    </section>
  );
}
