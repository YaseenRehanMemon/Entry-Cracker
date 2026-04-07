import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import type { ChapterNotePreview } from "@/lib/notes-preview";
import { getChapterNoteMapping } from "@/lib/teacher-notes-map";

export interface NoteListItem {
  slug: string;
  label: string;
  title: string;
  chapter: string;
  subject: string;
  exam: string;
  teacherName: string;
  blockCount: number;
  sourceIssuesCount: number;
  chapterSlugs: string[];
}

export async function hasNotesForBook(bookSlug: string) {
  const book = await prisma.book.findUnique({
    where: { slug: bookSlug },
    select: { id: true, _count: { select: { notes: true } } },
  });
  return (book?._count.notes ?? 0) > 0;
}

export async function getBookNotes(bookSlug: string): Promise<NoteListItem[]> {
  const book = await prisma.book.findUnique({
    where: { slug: bookSlug },
    select: {
      notes: {
        orderBy: { sortOrder: "asc" },
        select: {
          slug: true,
          label: true,
          title: true,
          chapter: true,
          subject: true,
          exam: true,
          teacherName: true,
          chapterSlugs: true,
          blocks: true,
          sourceIssues: true,
        },
      },
    },
  });

  return (book?.notes ?? []).map((note) => ({
    slug: note.slug,
    label: note.label,
    title: note.title,
    chapter: note.chapter,
    subject: note.subject,
    exam: note.exam,
    teacherName: note.teacherName,
    blockCount: Array.isArray(note.blocks) ? (note.blocks as any[]).length : 0,
    sourceIssuesCount: Array.isArray(note.sourceIssues) ? (note.sourceIssues as any[]).length : 0,
    chapterSlugs: note.chapterSlugs,
  }));
}

export async function getNoteForBook(bookSlug: string, noteSlug: string): Promise<ChapterNotePreview | null> {
  const note = await prisma.bookNote.findFirst({
    where: {
      slug: noteSlug,
      book: { slug: bookSlug },
    },
    select: {
      title: true,
      subject: true,
      exam: true,
      chapter: true,
      slug: true,
      teacherName: true,
      blocks: true,
      sourceIssues: true,
    },
  });

  if (!note) return null;

  return {
    title: note.title,
    subject: note.subject,
    exam: note.exam,
    chapter: note.chapter,
    chapterSlug: note.slug,
    teacherName: note.teacherName,
    sourceType: "teacher_pdf_notes",
    blocks: (note.blocks as ChapterNotePreview["blocks"]) ?? [],
    sourceIssues: (note.sourceIssues as string[]) ?? [],
  };
}

export async function getMappedNoteForChapter(bookSlug: string, chapterSlug: string) {
  const mapping = getChapterNoteMapping(bookSlug, chapterSlug);
  if (!mapping) return null;
  const targetBookSlug = mapping.notesBookSlug ?? bookSlug;

  const note = await prisma.bookNote.findFirst({
    where: {
      slug: mapping.noteSlug,
      book: { slug: targetBookSlug },
    },
    select: { slug: true, label: true, book: { select: { id: true } } },
  });

  return note ? { noteSlug: note.slug, label: note.label, bookId: note.book.id } : null;
}
