"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { Lock, BookOpen, ArrowRight } from "lucide-react";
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
              "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer border",
              activeExam === exam
                ? "bg-text-primary text-surface-primary border-text-primary shadow-sm"
                : "bg-surface-secondary text-text-secondary border-border-default hover:border-border-strong hover:text-text-primary"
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
              "px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-150 cursor-pointer",
              activeSubject === subject
                ? "text-accent bg-accent-subtle"
                : "text-text-tertiary hover:text-text-secondary"
            )}
          >
            {subject}
          </button>
        ))}
      </div>

      {/* Book grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((book) => {
            const progressPct =
              book.totalQuestions > 0 ? Math.round((book.attempted / book.totalQuestions) * 100) : 0;

            return (
              <Link key={book.id} href={`/books/${book.id}`} className="block group">
                <div className="relative flex flex-col h-full bg-surface-secondary border border-border-default rounded-xl overflow-hidden hover:border-accent/40 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-200">
                  <div className="p-5 flex flex-col flex-1">
                    {/* Header row */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-text-tertiary">
                          {book.exam} • {book.subject}
                        </span>
                        <h3 className="text-body-lg font-bold text-text-primary leading-tight group-hover:text-accent transition-colors duration-150">
                          {book.name}
                        </h3>
                      </div>
                      {!book.hasAccess && (
                        <div className="w-8 h-8 rounded-full bg-surface-tertiary flex items-center justify-center shrink-0">
                          <Lock className="h-3.5 w-3.5 text-text-tertiary" />
                        </div>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-3 mb-6">
                       <div className="flex flex-col">
                          <span className="text-[10px] text-text-tertiary font-medium uppercase">Chapters</span>
                          <span className="text-body-sm font-bold text-text-secondary">{book.chapterCount}</span>
                       </div>
                       <div className="w-px h-6 bg-border-default" />
                       <div className="flex flex-col">
                          <span className="text-[10px] text-text-tertiary font-medium uppercase">Questions</span>
                          <span className="text-body-sm font-bold text-text-secondary">{book.totalQuestions.toLocaleString()}</span>
                       </div>
                    </div>

                    {/* Spacer to push bottom content down */}
                    <div className="flex-1" />

                    {/* Progress or action note */}
                    <div className="mt-4 pt-4 border-t border-border-default/60">
                      {book.hasAccess ? (
                        book.attempted > 0 ? (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                              <span className="text-text-secondary">{progressPct}% Complete</span>
                              {book.accuracy !== null && (
                                <span className="text-accent">{book.accuracy}% Accuracy</span>
                              )}
                            </div>
                            <ProgressBar value={book.attempted} max={book.totalQuestions} className="h-1.5" />
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase tracking-wider group-hover:gap-3 transition-all">
                            Start Learning <ArrowRight className="h-3.5 w-3.5" />
                          </div>
                        )
                      ) : (
                        <div className="flex items-center justify-between">
                          {book.price > 0 ? (
                            <span className="text-body-sm font-bold text-text-primary">
                              Rs. {book.price.toLocaleString()}
                            </span>
                          ) : (
                             <span className="text-body-sm font-bold text-text-tertiary">Locked</span>
                          )}
                          <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
                            {book.hasFreeDemo ? "Free Demo Available" : "View Details"}
                          </span>
                        </div>
                      )}
                    </div>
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
