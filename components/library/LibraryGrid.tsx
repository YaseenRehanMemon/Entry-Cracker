"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { Lock, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BookItem {
  id: string;
  name: string;
  subject: string;
  exam: string;
  chapterCount: number;
  totalQuestions: number;
  hasAccess: boolean;
  hasFreeDemo: boolean;
  price: number;
  subjectColor: string;
  attempted: number;
  accuracy: number | null;
}

interface LibraryGridProps {
  books: BookItem[];
}

export default function LibraryGrid({ books }: LibraryGridProps) {
  const [activeExam, setActiveExam] = useState("All");
  const [activeSubject, setActiveSubject] = useState("All");

  const exams = useMemo(() => {
    const set = new Set(books.map((b) => b.exam));
    return ["All", ...Array.from(set).sort()];
  }, [books]);

  const subjects = useMemo(() => {
    const filtered = activeExam === "All" ? books : books.filter((b) => b.exam === activeExam);
    const set = new Set(filtered.map((b) => b.subject));
    return ["All", ...Array.from(set).sort()];
  }, [books, activeExam]);

  const filtered = useMemo(() => {
    return books.filter((b) => {
      if (activeExam !== "All" && b.exam !== activeExam) return false;
      if (activeSubject !== "All" && b.subject !== activeSubject) return false;
      return true;
    });
  }, [books, activeExam, activeSubject]);

  // Reset subject filter when exam changes and subject no longer exists
  const handleExamChange = (exam: string) => {
    setActiveExam(exam);
    setActiveSubject("All");
  };

  return (
    <div className="space-y-5">
      {/* Exam filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {exams.map((exam) => (
          <button
            key={exam}
            onClick={() => handleExamChange(exam)}
            className={cn(
              "px-3.5 py-1.5 rounded-md text-body-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer",
              activeExam === exam
                ? "bg-accent text-white"
                : "bg-surface-tertiary text-text-secondary hover:bg-surface-hover hover:text-text-primary"
            )}
          >
            {exam}
          </button>
        ))}
      </div>

      {/* Subject filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {subjects.map((subject) => (
          <button
            key={subject}
            onClick={() => setActiveSubject(subject)}
            className={cn(
              "px-3 py-1 rounded-md text-caption font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer border",
              activeSubject === subject
                ? "border-accent bg-accent-subtle text-accent"
                : "border-border-default bg-surface-secondary text-text-secondary hover:border-border-strong hover:text-text-primary"
            )}
          >
            {subject}
          </button>
        ))}
      </div>

      {/* Book grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((book) => {
            const progressPct =
              book.totalQuestions > 0 ? Math.round((book.attempted / book.totalQuestions) * 100) : 0;

            return (
              <Link key={book.id} href={`/books/${book.id}`} className="block group">
                <div className="relative flex flex-col h-full bg-surface-secondary border border-border-default rounded-lg overflow-hidden hover:border-border-strong hover:shadow-sm transition-all duration-150">
                  {/* Color top bar */}
                  <div className="h-1.5 w-full" style={{ backgroundColor: book.subjectColor }} />

                  <div className="p-4 flex flex-col flex-1">
                    {/* Badges row */}
                    <div className="flex items-center gap-1.5 mb-2">
                      <Badge variant="neutral">{book.exam}</Badge>
                      <Badge variant="neutral">{book.subject}</Badge>
                      {!book.hasAccess && (
                        <Lock className="h-3.5 w-3.5 text-text-tertiary ml-auto shrink-0" />
                      )}
                    </div>

                    {/* Book name */}
                    <h3 className="text-body font-semibold text-text-primary leading-snug line-clamp-2 group-hover:text-accent transition-colors duration-150">
                      {book.name}
                    </h3>

                    {/* Stats */}
                    <p className="text-caption text-text-tertiary mt-1.5">
                      {book.chapterCount} chapters · {book.totalQuestions.toLocaleString()} MCQs
                    </p>

                    {/* Spacer to push bottom content down */}
                    <div className="flex-1" />

                    {/* Progress or demo note */}
                    {book.hasAccess && book.attempted > 0 ? (
                      <div className="mt-3 pt-3 border-t border-border-default">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-caption text-text-secondary">
                            {progressPct}% complete
                          </span>
                          {book.accuracy !== null && (
                            <span className="text-caption text-text-secondary">
                              {book.accuracy}% accuracy
                            </span>
                          )}
                        </div>
                        <ProgressBar value={book.attempted} max={book.totalQuestions} />
                      </div>
                    ) : !book.hasAccess ? (
                      <div className="mt-3 pt-3 border-t border-border-default flex items-center justify-between">
                        {book.price > 0 ? (
                          <span className="text-caption font-semibold text-accent">
                            From Rs. {book.price.toLocaleString()}
                          </span>
                        ) : book.hasFreeDemo ? (
                          <span className="text-caption text-accent font-medium">Free demo available</span>
                        ) : (
                          <span className="text-caption text-text-tertiary">Locked</span>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <BookOpen className="h-10 w-10 text-text-tertiary mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-body font-medium text-text-primary">No books found</p>
          <p className="text-body-sm text-text-secondary mt-1">Try a different filter</p>
        </div>
      )}
    </div>
  );
}
