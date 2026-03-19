"use client";

import Link from "next/link";
import ProgressBar from "@/components/ui/ProgressBar";
import { BookOpen, ArrowRight, Lock } from "lucide-react";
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
  const groupedByExam = new Map<string, BookItem[]>();
  books.forEach((book) => {
    const examBooks = groupedByExam.get(book.exam) || [];
    examBooks.push(book);
    groupedByExam.set(book.exam, examBooks);
  });

  const sortedExams = Array.from(groupedByExam.keys()).sort((a, b) => {
    if (a === "MDCAT") return -1;
    if (b === "MDCAT") return 1;
    if (a === "ECAT") return -1;
    if (b === "ECAT") return 1;
    return a.localeCompare(b);
  });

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
      {sortedExams.map((exam) => {
        const examBooks = groupedByExam.get(exam)!;
        const totalQuestions = examBooks.reduce((sum, b) => sum + b.totalQuestions, 0);
        const totalAttempted = examBooks.reduce((sum, b) => sum + b.attempted, 0);
        const progressPct = totalQuestions > 0 ? Math.round((totalAttempted / totalQuestions) * 100) : 0;

        return (
          <div
            key={exam}
            className="bg-surface-secondary border border-border-default rounded-xl overflow-hidden"
          >
            {/* Exam Header */}
            <div className="px-5 py-4 border-b border-border-default flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <span className="text-sm font-bold text-accent">{exam.slice(0, 2).toUpperCase()}</span>
                </div>
                <div>
                  <h2 className="text-h3 font-bold text-text-primary">{exam}</h2>
                  <p className="text-caption text-text-secondary">
                    {examBooks.length} books • {totalQuestions.toLocaleString()} MCQs
                  </p>
                </div>
              </div>
              {totalAttempted > 0 && (
                <div className="hidden sm:flex items-center gap-3">
                  <span className="text-caption font-medium text-text-secondary">{progressPct}%</span>
                  <div className="w-20">
                    <ProgressBar value={totalAttempted} max={totalQuestions} className="h-1.5" />
                  </div>
                </div>
              )}
            </div>

            {/* Books Grid inside the card */}
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {examBooks.map((book) => (
                <Link
                  key={book.id}
                  href={`/books/${book.id}`}
                  className="group block p-3 bg-surface-tertiary/50 rounded-lg hover:bg-surface-hover border border-transparent hover:border-border-default transition-all"
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium text-text-tertiary uppercase tracking-wide">{book.subject}</p>
                      <h3 className="text-body-sm font-semibold text-text-primary truncate group-hover:text-accent transition-colors">
                        {book.name}
                      </h3>
                    </div>
                    {!book.hasAccess && (
                      <Lock className="h-3.5 w-3.5 text-text-tertiary shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-text-secondary">
                    <span>{book.chapterCount} ch</span>
                    <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
                    <span>{book.totalQuestions.toLocaleString()} MCQs</span>
                  </div>

                  {book.hasAccess && book.attempted > 0 ? (
                    <div className="mt-2 pt-2 border-t border-border-default/50">
                      <div className="flex items-center justify-between text-[10px] font-medium">
                        <span className="text-text-secondary">{Math.round((book.attempted / book.totalQuestions) * 100)}%</span>
                        {book.accuracy !== null && (
                          <span className="text-accent">{book.accuracy}%</span>
                        )}
                      </div>
                    </div>
                  ) : book.hasAccess ? (
                    <div className="mt-2 pt-2 border-t border-border-default/50 flex items-center gap-1 text-accent font-medium text-[10px]">
                      Start <ArrowRight className="h-3 w-3" />
                    </div>
                  ) : book.hasFreeDemo ? (
                    <div className="mt-2 pt-2 border-t border-border-default/50 text-[10px] font-medium text-accent">
                      Free demo
                    </div>
                  ) : null}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}