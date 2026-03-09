"use client";

import { useState, useMemo } from "react";
import { AlertCircle, CheckCircle, Filter, X } from "lucide-react";
import Button from "@/components/ui/Button";
import MathText from "@/components/ui/MathTextDynamic";
import BookmarkButton from "@/components/ui/BookmarkButton";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface WrongQuestion {
  id: string;
  createdAt: Date | string;
  questionId: string;
  wrongCount?: number;
  question: {
    id: string;
    questionText: string;
    difficulty: string;
    chapterId: string;
    options: { key: string; text: string; isCorrect: boolean }[];
    chapter: {
      id: string;
      name: string;
      bookId: string;
      book: {
        id: string;
        name: string;
        subject: { name: string; exam: { name: string } };
      };
    };
    tags: { tag: { id: string; name: string } }[];
  };
}

interface WrongQuestionsClientProps {
  initialQuestions: any[];
  stats: {
    totalWrongAttempts: number;
    masteredCount: number;
    uniqueWrongQuestions: number;
    totalAttempts: number;
  };
}

function buildWrongQuestionList(initialQuestions: any[]): WrongQuestion[] {
  const questionMap = new Map<string, WrongQuestion>();
  initialQuestions.forEach((q) => {
    const qid = q.questionId || q.question?.id;
    const questionData = q.question || q;

    if (!questionMap.has(qid)) {
      questionMap.set(qid, {
        id: q.id,
        createdAt: q.createdAt,
        questionId: qid,
        wrongCount: 1,
        question: questionData,
      });
    } else {
      const existing = questionMap.get(qid)!;
      existing.wrongCount = (existing.wrongCount || 0) + 1;
    }
  });
  return Array.from(questionMap.values());
}

export default function WrongQuestionsClient({
  initialQuestions,
  stats,
}: WrongQuestionsClientProps) {
  const [questions, setQuestions] = useState<WrongQuestion[]>(() => buildWrongQuestionList(initialQuestions));

  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Get unique books and subjects for filtering
  const filters = useMemo(() => {
    const books = new Map<string, { name: string; count: number }>();
    const subjects = new Map<string, { name: string; count: number }>();

    questions.forEach((q) => {
      const bookKey = q.question.chapter.book.id;
      const subjectKey = q.question.chapter.book.subject.name;

      if (!books.has(bookKey)) {
        books.set(bookKey, { name: q.question.chapter.book.name, count: 0 });
      }
      books.get(bookKey)!.count++;

      if (!subjects.has(subjectKey)) {
        subjects.set(subjectKey, { name: subjectKey, count: 0 });
      }
      subjects.get(subjectKey)!.count++;
    });

    return { books, subjects };
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (selectedBook && q.question.chapter.book.id !== selectedBook) return false;
      if (selectedSubject && q.question.chapter.book.subject.name !== selectedSubject) return false;
      return true;
    });
  }, [questions, selectedBook, selectedSubject]);

  const clearFilters = () => {
    setSelectedBook(null);
    setSelectedSubject(null);
  };

  const markAsMastered = async (questionId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/practice/wrong-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, action: "master" }),
      });

      if (res.ok) {
        setQuestions((prev) => prev.filter((q) => q.questionId !== questionId));
      }
    } catch (error) {
      console.error("Failed to mark as mastered:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const currentWrongAttempts = questions.reduce((sum, item) => sum + (item.wrongCount || 0), 0);
  const resolvedQuestions = stats.uniqueWrongQuestions - questions.length;
  const accuracy = stats.totalAttempts > 0
    ? Math.round(((stats.totalAttempts - currentWrongAttempts) / stats.totalAttempts) * 100)
    : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-h1 text-text-primary">Wrong Questions</h1>
          <p className="text-body text-text-secondary mt-1">
            Practice questions you got wrong to improve your weak areas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-body-sm text-text-secondary">
            {filteredQuestions.length} question{filteredQuestions.length !== 1 ? "s" : ""}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filter</span>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="bg-surface-tertiary rounded-md p-3 border-l-[3px] border-error">
          <p className="text-overline text-text-tertiary">WRONG ANSWERS</p>
          <p className="text-h3 text-text-primary mt-0.5">{questions.length}</p>
        </div>
        <div className="bg-surface-tertiary rounded-md p-3 border-l-[3px] border-warning">
          <p className="text-overline text-text-tertiary">TOTAL ATTEMPTS</p>
          <p className="text-h3 text-text-primary mt-0.5">{currentWrongAttempts}</p>
        </div>
        <div className="bg-surface-tertiary rounded-md p-3 border-l-[3px] border-success">
          <p className="text-overline text-text-tertiary">MASTERED</p>
          <p className="text-h3 text-text-primary mt-0.5">{stats.masteredCount + resolvedQuestions}</p>
        </div>
        <div className="bg-surface-tertiary rounded-md p-3 border-l-[3px] border-accent">
          <p className="text-overline text-text-tertiary">ACCURACY</p>
          <p className="text-h3 text-text-primary mt-0.5">{accuracy}%</p>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="mb-6 p-4 bg-surface-secondary border border-border-default rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-body font-semibold text-text-primary">Filters</h2>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4" />
              Clear
            </Button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-caption text-text-secondary mb-1">Subject</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedSubject(null)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-body-sm transition-colors",
                    !selectedSubject
                      ? "bg-accent text-white"
                      : "bg-surface-tertiary text-text-secondary hover:bg-surface-hover"
                  )}
                >
                  All
                </button>
                {Array.from(filters.subjects.entries()).map(([key, value]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedSubject(key)}
                    className={cn(
                      "px-3 py-1.5 rounded-md text-body-sm transition-colors",
                      selectedSubject === key
                        ? "bg-accent text-white"
                        : "bg-surface-tertiary text-text-secondary hover:bg-surface-hover"
                    )}
                  >
                    {value.name} ({value.count})
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-caption text-text-secondary mb-1">Book</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedBook(null)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-body-sm transition-colors",
                    !selectedBook
                      ? "bg-accent text-white"
                      : "bg-surface-tertiary text-text-secondary hover:bg-surface-hover"
                  )}
                >
                  All
                </button>
                {Array.from(filters.books.entries()).map(([key, value]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedBook(key)}
                    className={cn(
                      "px-3 py-1.5 rounded-md text-body-sm transition-colors",
                      selectedBook === key
                        ? "bg-accent text-white"
                        : "bg-surface-tertiary text-text-secondary hover:bg-surface-hover"
                    )}
                  >
                    {value.name} ({value.count})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-4">
        {filteredQuestions.map((item) => (
          <div
            key={item.id}
            className="bg-surface-secondary border border-border-default rounded-lg p-4 hover:border-border-strong transition-colors"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" size="sm">
                    {item.question.chapter.book.subject.exam.name}
                  </Badge>
                  <span className="text-caption text-text-secondary">
                    {item.question.chapter.book.name} • {item.question.chapter.name}
                  </span>
                  {(item.wrongCount || 0) > 1 && (
                    <Badge variant="error" size="sm">
                      Wrong {item.wrongCount}x
                    </Badge>
                  )}
                </div>
                <div className="text-body text-text-primary leading-relaxed">
                  <MathText text={item.question.questionText} />
                </div>
                {item.question.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {item.question.tags.map((t) => (
                      <span
                        key={t.tag.id}
                        className="text-xs px-2 py-0.5 bg-accent-subtle text-accent rounded"
                      >
                        {t.tag.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <BookmarkButton questionId={item.question.id} size="sm" />
              </div>
            </div>

            {/* Options preview */}
            <div className="space-y-1.5">
              {item.question.options.slice(0, 4).map((opt) => (
                <div
                  key={opt.key}
                  className="flex items-center gap-2 px-3 py-2 bg-surface-tertiary rounded text-body-sm text-text-secondary"
                >
                  <span className="font-semibold text-text-secondary w-5">{opt.key}.</span>
                  <MathText text={opt.text} />
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    item.question.difficulty === "EASY"
                      ? "success"
                      : item.question.difficulty === "MEDIUM"
                        ? "warning"
                        : "error"
                  }
                  size="sm"
                >
                  {item.question.difficulty}
                </Badge>
                <span className="text-caption text-text-tertiary">
                  Attempted {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => markAsMastered(item.questionId)}
                  loading={isLoading}
                  className="text-success hover:text-success"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span className="hidden sm:inline">Mark Mastered</span>
                </Button>
                <a
                  href={`/books/${item.question.chapter.bookId}/chapters/${item.question.chapterId}/practice`}
                  className="text-body-sm text-accent hover:text-accent-hover font-medium"
                >
                  Practice →
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredQuestions.length === 0 && (
        <div className="text-center py-10">
          <AlertCircle className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
          <h3 className="text-h3 text-text-primary mb-1">No questions found</h3>
          <p className="text-body text-text-secondary">
            Try adjusting your filters or practice more questions.
          </p>
        </div>
      )}
    </div>
  );
}
