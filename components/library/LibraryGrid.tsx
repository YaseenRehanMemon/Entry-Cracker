"use client";

import { useState } from "react";
import Link from "next/link";
import ProgressBar from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";
import { Library, FileText } from "lucide-react";

interface BookGroup {
  exam: string;
  examSlug: string;
  books: {
    id: string;
    name: string;
    totalQuestions: number;
    chapterCount: number;
    subject: string;
    attempted: number;
    accuracy: number | null;
  }[];
}

interface FlpItem {
  id: string;
  name: string;
  exam: string;
  examSlug: string;
  totalQuestions: number;
  chapterCount: number;
}

interface LibraryGridProps {
  bookGroups: BookGroup[];
  flpBooks: FlpItem[];
  isLoggedIn: boolean;
}

export default function LibraryGrid({
  bookGroups,
  flpBooks,
  isLoggedIn,
}: LibraryGridProps) {
  const isFlpEmpty = flpBooks.length === 0;
  const [activeTab, setActiveTab] = useState<"books" | "flps">("books");

  const totalBooks = bookGroups.reduce((sum, g) => sum + g.books.length, 0);

  // ── Empty State ──
  if (totalBooks === 0 && isFlpEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="w-14 h-14 rounded-2xl bg-surface-tertiary flex items-center justify-center mb-5">
          <Library className="h-7 w-7 text-text-tertiary" strokeWidth={1.5} />
        </div>
        <p className="text-body font-semibold text-text-primary">No books available</p>
        <p className="text-body-sm text-text-secondary mt-1 text-center max-w-xs">
          Books will appear here once they&apos;re added to the library.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Tab Switcher ── */}
      <div className="flex gap-4 sm:gap-6 border-b border-border-default">
        {[
          { key: "books" as const, label: "Books", count: totalBooks },
          { key: "flps" as const, label: "FLPs", count: flpBooks.length },
        ]
          .filter((tab) => tab.key !== "flps" || !isFlpEmpty)
          .map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative pb-2 sm:pb-3 text-body-sm font-medium transition-colors",
                activeTab === tab.key
                  ? "text-text-primary"
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              {tab.label}
              <span className="ml-1.5 text-caption text-text-tertiary">{tab.count}</span>
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
              )}
            </button>
          ))}
      </div>

      {/* ── Books Tab ── */}
      {activeTab === "books" && (
        <div className="space-y-8">
          {bookGroups.map((group) => (
            <section key={group.examSlug}>
              {/* Section Header */}
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <h2 className="text-lg sm:text-h2 font-semibold text-text-primary">{group.exam}</h2>
                <span className="px-2 py-0.5 rounded-full bg-surface-tertiary text-caption text-text-tertiary whitespace-nowrap">
                  {group.books.length} book{group.books.length !== 1 ? "s" : ""}
                </span>
                <div className="flex-1 h-px bg-border-default" />
              </div>

              {/* Book Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {group.books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ── FLPs Tab ── */}
      {activeTab === "flps" && !isFlpEmpty && (
        <section>
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-h2 text-text-primary">Full-Length Papers</h2>
            <span className="px-2 py-0.5 rounded-full bg-surface-tertiary text-caption text-text-tertiary whitespace-nowrap">
              {flpBooks.length} FLP{flpBooks.length !== 1 ? "s" : ""}
            </span>
            <div className="flex-1 h-px bg-border-default" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {flpBooks.map((book) => (
              <FlpCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────
 * BookCard
 * ────────────────────────────────────────────── */
function BookCard({ book }: { book: BookGroup["books"][number] }) {
  const progressPercent = Math.round((book.attempted / book.totalQuestions) * 100);

  return (
    <Link
      href={`/books/${book.id}`}
      className="group relative block rounded-xl border border-border-default bg-surface-secondary p-3 sm:p-4 library-card-hover hover:border-border-strong hover:shadow-md transition-all duration-200"
    >
      {/* Subtle left accent bar */}
      <span className="absolute left-0 top-3 bottom-3 w-0.5 bg-accent/15 rounded-full group-hover:bg-accent/30 transition-colors" />

      {/* Subject & MCQ badge */}
      <div className="flex items-center gap-2 mb-2 pl-2.5">
        <span className="text-overline text-text-tertiary">{book.subject}</span>
        <span className="px-1.5 py-0.5 rounded-md bg-surface-tertiary text-caption text-text-tertiary">
          {book.totalQuestions.toLocaleString()} MCQs
        </span>
      </div>

      {/* Title */}
      <h3 className="text-body-sm sm:text-body font-semibold text-text-primary pl-2.5 leading-snug">
        {book.name}
      </h3>

      {/* Progress or chapter count */}
      {book.attempted > 0 ? (
        <div className="mt-3 pt-3 border-t border-border-default pl-2.5 space-y-1.5">
          <ProgressBar
            value={book.attempted}
            max={book.totalQuestions}
            color={progressPercent === 100 ? "success" : "accent"}
            className="h-1"
            aria-label={`${progressPercent}% complete`}
          />
          <div className="flex items-center justify-between">
            <span className="text-caption text-text-tertiary">
              {progressPercent}% complete
            </span>
            {book.accuracy !== null && (
              <span className="text-caption text-text-tertiary">
                {book.accuracy}% accuracy
              </span>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-2 text-caption text-text-tertiary pl-2.5">
          {book.chapterCount} chapter{book.chapterCount !== 1 ? "s" : ""}
        </p>
      )}
    </Link>
  );
}

/* ──────────────────────────────────────────────
 * FlpCard
 * ────────────────────────────────────────────── */
function FlpCard({ book }: { book: FlpItem }) {
  return (
    <Link
      href={`/mock-tests/${book.id}`}
      className="group relative block rounded-xl border border-border-default bg-surface-secondary p-3 sm:p-4 library-card-hover hover:border-accent/30 hover:shadow-md transition-all duration-200"
    >
      {/* Accent top border for FLP distinction */}
      <span className="absolute top-0 left-2 sm:left-3 right-2 sm:right-3 h-0.5 bg-gradient-to-r from-accent/30 to-accent/10 rounded-full group-hover:from-accent/50 group-hover:to-accent/20 transition-all" />

      {/* Badge row */}
      <div className="flex items-center gap-2 mb-2 pt-1">
        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-overline text-accent">
          {book.exam}
        </span>
        <span className="text-overline text-text-tertiary">FLP</span>
      </div>

      {/* Title */}
      <h3 className="text-body-sm sm:text-body font-semibold text-text-primary leading-snug">
        {book.name}
      </h3>

      {/* Meta */}
      <p className="mt-2 text-caption text-text-tertiary">
        {book.totalQuestions.toLocaleString()} MCQs &middot; {book.chapterCount} section
        {book.chapterCount !== 1 ? "s" : ""}
      </p>

      {/* Subtle FLP indicator icon */}
      <FileText className="absolute right-3 bottom-3 h-4 w-4 text-text-tertiary/30 group-hover:text-accent/30 transition-colors" strokeWidth={1.5} />
    </Link>
  );
}
