import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import NotesRenderer from "@/components/notes/NotesRenderer";
import { getCachedBook } from "@/lib/cached-queries";
import { getBookNotes, getNoteForBook } from "@/lib/teacher-notes";

export default async function BookNoteReaderPage({
  params,
}: {
  params: Promise<{ bookId: string; noteSlug: string }>;
}) {
  const { bookId, noteSlug } = await params;
  const book = await getCachedBook(bookId);
  if (!book) notFound();

  const note = await getNoteForBook(book.slug, noteSlug);
  if (!note) notFound();

  const notes = await getBookNotes(book.slug);
  const currentIndex = notes.findIndex((item) => item.slug === noteSlug);
  const previous = currentIndex > 0 ? notes[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < notes.length - 1 ? notes[currentIndex + 1] : null;

  return (
    <div className="space-y-4 sm:space-y-5">
      <nav className="flex flex-wrap items-center gap-1.5 text-caption" aria-label="Breadcrumb">
        <Link href="/my-library" className="text-text-secondary hover:text-text-primary transition-colors">
          My Library
        </Link>
        <span className="text-text-tertiary" aria-hidden="true">/</span>
        <Link href={`/books/${bookId}`} className="text-text-secondary hover:text-text-primary transition-colors">
          {book.name}
        </Link>
        <span className="text-text-tertiary" aria-hidden="true">/</span>
        <Link href={`/books/${bookId}/notes`} className="text-text-secondary hover:text-text-primary transition-colors">
          Notes
        </Link>
        <span className="text-text-tertiary" aria-hidden="true">/</span>
        <span className="text-text-primary font-medium">{note.title}</span>
      </nav>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={`/books/${bookId}/notes`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border-default bg-surface-secondary px-4 py-2 text-caption text-text-secondary hover:text-text-primary sm:w-auto sm:justify-start"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to all notes
        </Link>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">
          {previous ? (
            <Link
              href={`/books/${bookId}/notes/${previous.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border-default bg-surface-secondary px-4 py-2 text-caption text-text-secondary hover:text-text-primary sm:flex-none"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Link>
          ) : null}
          {next ? (
            <Link
              href={`/books/${bookId}/notes/${next.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border-default bg-surface-secondary px-4 py-2 text-caption text-text-secondary hover:text-text-primary sm:flex-none"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </div>

      <NotesRenderer note={note} />
    </div>
  );
}
