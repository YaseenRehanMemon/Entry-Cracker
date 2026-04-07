import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronRight, FileText } from "lucide-react";
import { getCachedBook } from "@/lib/cached-queries";
import { getBookNotes } from "@/lib/teacher-notes";

export default async function BookNotesIndexPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const { bookId } = await params;
  const book = await getCachedBook(bookId);
  if (!book) notFound();

  const notes = await getBookNotes(book.slug);
  if (!notes.length) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-1 sm:px-0">
      <nav className="flex items-center gap-1.5 text-caption" aria-label="Breadcrumb">
        <Link href="/my-library" className="text-text-secondary hover:text-text-primary transition-colors">
          My Library
        </Link>
        <span className="text-text-tertiary" aria-hidden="true">/</span>
        <Link href={`/books/${bookId}`} className="text-text-secondary hover:text-text-primary transition-colors">
          {book.name}
        </Link>
        <span className="text-text-tertiary" aria-hidden="true">/</span>
        <span className="text-text-primary font-medium">Notes</span>
      </nav>

      <section className="rounded-2xl border border-border-default bg-surface-secondary px-4 py-5 shadow-sm sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-center gap-3 text-caption text-text-tertiary">
          <span className="rounded-full bg-surface-secondary px-3 py-1.5">{book.subject.exam.name}</span>
          <span className="rounded-full bg-surface-secondary px-3 py-1.5">{book.subject.name}</span>
          <span className="rounded-full border border-border-default bg-surface-primary px-3 py-1.5">{notes.length} note units</span>
        </div>
        <h1 className="mt-4 text-h1 text-text-primary sm:text-display">{book.name}</h1>
        <p className="mt-3 max-w-3xl text-body text-text-secondary sm:text-body-lg">
          These notes are rendered as digital study chapters. Open any unit to read concepts, formulas, examples, and revision points in a cleaner format than the original PDF.
        </p>
      </section>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {notes.map((note) => (
          <Link
            key={note.slug}
            href={`/books/${bookId}/notes/${note.slug}`}
            className="group rounded-2xl border border-border-default bg-surface-secondary px-4 py-4 shadow-sm transition-all hover:border-accent/35 hover:shadow-md sm:px-5 sm:py-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-accent/8 px-3 py-1 text-[11px] font-semibold text-accent sm:text-caption">
                {note.label}
              </span>
              <ChevronRight className="h-4 w-4 text-text-tertiary transition-transform group-hover:translate-x-1" />
            </div>
            <h2 className="mt-3 text-lg font-semibold leading-tight text-text-primary sm:text-h2">{note.title}</h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary sm:text-body">{note.chapter}</p>

            <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-text-tertiary sm:text-caption">
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                {note.blockCount} blocks
              </span>
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                {note.teacherName}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
