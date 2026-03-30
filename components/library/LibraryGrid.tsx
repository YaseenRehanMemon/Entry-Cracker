"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProgressBar from "@/components/ui/ProgressBar";
import { ArrowRight, BookOpen, Check, Lock, MoveRight } from "lucide-react";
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
  purchaseHref: string;
  requiresLogin: boolean;
}

interface FullAccessSummary {
  price: number;
  originalPrice: number;
  totalBooks: number;
  totalQuestions: number;
  hasAccess: boolean;
  href: string;
  purchaseHref: string;
  requiresLogin: boolean;
}

interface LibraryGridProps {
  books: BookItem[];
  bundles: BundleItem[];
  fullAccess: FullAccessSummary;
  initialSelectedExam?: string | null;
}

export default function LibraryGrid({
  books,
  bundles,
  fullAccess,
  initialSelectedExam,
}: LibraryGridProps) {
  const [selectedExam, setSelectedExam] = useState<string>(
    bundles.some((bundle) => bundle.examSlug === initialSelectedExam)
      ? (initialSelectedExam ?? bundles[0]?.examSlug ?? "mdcat")
      : (bundles[0]?.examSlug ?? "mdcat")
  );
  const detailsRef = useRef<HTMLDivElement | null>(null);

  const selectedBundle = bundles.find((bundle) => bundle.examSlug === selectedExam) ?? bundles[0] ?? null;
  const selectedBooks = useMemo(
    () =>
      books
        .filter((book) => selectedBundle?.includedBookIds.includes(book.id))
        .sort((a, b) => {
          if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
          if (b.totalQuestions !== a.totalQuestions) return b.totalQuestions - a.totalQuestions;
          return a.name.localeCompare(b.name);
        }),
    [books, selectedBundle]
  );
  const selectedAttempted = selectedBooks.reduce((sum, book) => sum + book.attempted, 0);
  const selectedQuestions = selectedBooks.reduce((sum, book) => sum + book.totalQuestions, 0);
  const progressPct = selectedQuestions > 0 ? Math.round((selectedAttempted / selectedQuestions) * 100) : 0;
  const accent = getExamAccent(selectedExam);

  if (books.length === 0) {
    return (
      <div className="text-center py-16">
        <BookOpen className="h-12 w-12 text-text-tertiary mx-auto mb-4" strokeWidth={1.5} />
        <p className="text-body font-medium text-text-primary">No books available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-text-tertiary">Best overall value</p>
            <h2 className="text-2xl md:text-3xl font-black text-text-primary mt-3">Full Access</h2>
            <p className="text-body text-text-secondary mt-3">
              Best first purchase for users who do not want to bounce between books, pricing, and repeated payment decisions.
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

          <div className="w-full max-w-sm rounded-2xl border border-border-default bg-surface-primary p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            <p className="text-caption text-text-tertiary line-through">
              Rs. {fullAccess.originalPrice.toLocaleString()}
            </p>
            <p className="text-3xl font-black text-text-primary mt-1">
              Rs. {fullAccess.price.toLocaleString()}
            </p>
            <p className="text-body-sm text-text-secondary mt-2">
              Save Rs. {(fullAccess.originalPrice - fullAccess.price).toLocaleString()} against buying books separately.
            </p>
            <Link
              href={fullAccess.hasAccess ? fullAccess.href : fullAccess.purchaseHref}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 h-11 px-4 rounded-lg bg-accent text-white font-semibold hover:bg-accent-hover transition-colors"
            >
              {fullAccess.hasAccess ? "Already included" : fullAccess.requiresLogin ? "Login to Purchase" : "Purchase Full Access"}
              {!fullAccess.hasAccess && <ArrowRight className="h-4 w-4" />}
            </Link>
          </div>
        </div>
      </section>

      {bundles.length > 0 && selectedBundle && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">Choose an Exam Pack</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              Three clear options first. Click one and the details show below.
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
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em]",
                        selected ? "text-text-primary" : "text-text-tertiary"
                      )}
                    >
                      {selected ? "Selected" : "Tap to view"}
                      <MoveRight className="h-3 w-3" />
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mt-2">{bundle.examSlug?.toUpperCase()}</h3>
                  <p className="text-caption mt-2" style={{ color: selected ? "#cfd7e6" : undefined }}>
                    {bundle.bookCount} books • {bundle.questionCount.toLocaleString()} MCQs
                  </p>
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

          <div
            ref={detailsRef}
            className="rounded-2xl border border-border-default bg-surface-secondary overflow-hidden scroll-mt-24"
          >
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
                    Purchase pending
                  </div>
                ) : (
                  <Link
                    href={selectedBundle.purchaseHref}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 h-11 px-4 rounded-lg text-white font-semibold transition-colors"
                    style={{ backgroundColor: accent }}
                  >
                    {selectedBundle.requiresLogin ? "Login to Purchase" : "Purchase Pack"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {selectedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        </section>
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

function BookCard({ book }: { book: BookItem }) {
  return (
    <Link
      href={`/books/${book.id}`}
      prefetch
      className="group block rounded-xl border border-border-default bg-surface-primary p-4 hover:bg-surface-secondary transition-colors"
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
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {book.hasAccess ? (
            <Check className="h-4 w-4 text-success" />
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 text-text-tertiary" />
              <span className="text-body-sm font-bold text-text-primary">
                Rs. {book.price.toLocaleString()}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] text-text-secondary flex-wrap">
        {book.hasMeaningfulChapterStructure && (
          <>
            <span>{book.chapterCount} chapters</span>
            <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
          </>
        )}
        <span>{book.totalQuestions.toLocaleString()} MCQs</span>
      </div>

      {book.hasAccess && book.attempted > 0 ? (
        <div className="mt-4 pt-3 border-t border-border-default/60 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="text-text-secondary">
              {Math.round((book.attempted / book.totalQuestions) * 100)}% done
            </span>
            {book.accuracy !== null && <span className="text-text-primary">{book.accuracy}% accuracy</span>}
          </div>
          <ProgressBar value={book.attempted} max={book.totalQuestions} className="h-1.5" />
        </div>
      ) : (
        <div className="mt-4 pt-3 border-t border-border-default/60 flex items-center justify-between">
          <span className="text-[11px] font-medium text-text-secondary">
            {book.hasAccess ? "Continue into the book" : book.hasFreeDemo ? "Start free chapter" : "View details"}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-primary">
            {book.hasAccess ? "Open" : book.hasFreeDemo ? "Start Free" : "Explore"}
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      )}
    </Link>
  );
}
