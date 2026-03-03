"use client";

import { useState, useMemo } from "react";
import { Bookmark, Filter, X } from "lucide-react";
import Button from "@/components/ui/Button";
import MathText from "@/components/ui/MathTextDynamic";
import BookmarkButton from "@/components/ui/BookmarkButton";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface SavedQuestionsClientProps {
  bookmarks: any[];
}

export default function SavedQuestionsClient({ bookmarks }: SavedQuestionsClientProps) {
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Get unique books and subjects for filtering
  const filters = useMemo(() => {
    const books = new Map<string, { name: string; count: number }>();
    const subjects = new Map<string, { name: string; count: number }>();

    bookmarks.forEach((b) => {
      const question = b.question || b;
      const bookKey = question.chapter.book.id;
      const subjectKey = question.chapter.book.subject.name;

      if (!books.has(bookKey)) {
        books.set(bookKey, { name: question.chapter.book.name, count: 0 });
      }
      books.get(bookKey)!.count++;

      if (!subjects.has(subjectKey)) {
        subjects.set(subjectKey, { name: subjectKey, count: 0 });
      }
      subjects.get(subjectKey)!.count++;
    });

    return { books, subjects };
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((b) => {
      const question = b.question || b;
      if (selectedBook && question.chapter.book.id !== selectedBook) return false;
      if (selectedSubject && question.chapter.book.subject.name !== selectedSubject) return false;
      return true;
    });
  }, [bookmarks, selectedBook, selectedSubject]);

  const clearFilters = () => {
    setSelectedBook(null);
    setSelectedSubject(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-h1 text-text-primary">Saved</h1>
        <div className="flex items-center gap-2">
          <span className="text-body-sm text-text-secondary">
            {filteredBookmarks.length} question{filteredBookmarks.length !== 1 ? "s" : ""}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="ml-2"
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filter</span>
          </Button>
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

      {/* Active filters display */}
      {(selectedBook || selectedSubject) && (
        <div className="mb-4 flex items-center gap-2 flex-wrap">
          <span className="text-caption text-text-secondary">Active filters:</span>
          {selectedSubject && (
            <Badge variant="secondary">{selectedSubject}</Badge>
          )}
          {selectedBook && (
            <Badge variant="outline">
              {(() => {
                const bm = bookmarks.find((b) => (b.question || b).chapter.book.id === selectedBook);
                return bm ? (bm.question || bm).chapter.book.name : selectedBook;
              })()}
            </Badge>
          )}
          <button onClick={clearFilters} className="text-caption text-text-secondary hover:text-text-primary underline">
            Clear all
          </button>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-4">
        {filteredBookmarks.map((bookmark) => {
          const question = bookmark.question || bookmark;
          return (
            <div
              key={bookmark.id}
              className="bg-surface-secondary border border-border-default rounded-lg p-4 hover:border-border-strong transition-colors"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" size="sm">
                      {question.chapter.book.subject.exam.name}
                    </Badge>
                    <span className="text-caption text-text-secondary">
                      {question.chapter.book.name} • {question.chapter.name}
                    </span>
                  </div>
                  <div className="text-body text-text-primary leading-relaxed">
                    <MathText text={question.questionText} />
                  </div>
                  {question.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {question.tags.map((t: any) => (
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
                <BookmarkButton questionId={question.id} size="sm" />
              </div>

              {/* Options preview */}
              <div className="space-y-1.5">
                {question.options.slice(0, 4).map((opt: any) => (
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
                      question.difficulty === "EASY"
                        ? "success"
                        : question.difficulty === "MEDIUM"
                          ? "warning"
                          : "error"
                    }
                    size="sm"
                  >
                    {question.difficulty}
                  </Badge>
                </div>
                <a
                  href={`/books/${question.chapter.bookId}/chapters/${question.chapterId}/practice`}
                  className="text-body-sm text-accent hover:text-accent-hover font-medium"
                >
                  Practice this chapter →
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
