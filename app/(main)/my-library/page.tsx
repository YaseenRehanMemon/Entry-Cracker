import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Button from "@/components/ui/Button";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getTotalQuestionCount, hasMeaningfulChapterStructure, isHiddenFromLibraryGrouping } from "@/lib/catalog";

export const metadata: Metadata = { title: "My Library | MCQ360" };

export default async function MyLibraryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const role = session.user.role || "USER";

  const [books, accessibleIds, lastSession] = await Promise.all([
    prisma.book.findMany({
      include: {
        subject: { include: { exam: true } },
        chapters: {
          include: { _count: { select: { questions: true } } },
        },
        _count: {
          select: { notes: true },
        },
      },
    }),
    getUserAccessibleBookIds(userId, role),
    prisma.practiceSession.findFirst({
      where: { userId, isComplete: false },
      orderBy: { lastActiveAt: "desc" },
      include: { chapter: { include: { book: true } } },
    }),
  ]);

  const ownedBooks = books
    .filter((book) => !isHiddenFromLibraryGrouping(book) && accessibleIds.has(book.id))
    .map((book) => ({
      id: book.id,
      name: book.name,
      questionCount: getTotalQuestionCount(book),
      chapterCount: book.chapters.length,
      noteCount: (book as any)._count?.notes ?? 0,
      type: (book as any).type,
      structured: hasMeaningfulChapterStructure(book.chapters),
      exam: book.subject.exam.name,
      subject: book.subject.name,
    }))
    .sort((a, b) => {
      // Notes usually go after MCQs or keep alphabetical
      if (a.type !== b.type) return a.type === "MCQ" ? -1 : 1;
      if (a.structured !== b.structured) return a.structured ? -1 : 1;
      if (b.type === "MCQ" && a.type === "MCQ" && b.questionCount !== a.questionCount) {
        return b.questionCount - a.questionCount;
      }
      if (b.type === "NOTES" && a.type === "NOTES" && b.noteCount !== a.noteCount) {
        return b.noteCount - a.noteCount;
      }
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-h1 text-text-primary">My Library</h1>
          <p className="text-body text-text-secondary mt-1">
            Your purchased books and notes live here.
          </p>
        </div>
        <Link href="/library">
          <Button variant="secondary">Explore More</Button>
        </Link>
      </div>

      {lastSession && (
        <Link
          href={`/books/${lastSession.chapter.bookId}/chapters/${lastSession.chapterId}/practice`}
          className="flex items-center justify-between p-4 rounded-xl bg-surface-secondary border border-accent/20 hover:border-accent/40 shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
              <Play className="h-5 w-5 fill-current" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-accent uppercase tracking-widest">Continue MCQs</p>
              <h3 className="text-body font-bold text-text-primary">{lastSession.chapter.book.name}</h3>
              <p className="text-caption text-text-secondary">
                {lastSession.chapter.name.split(" - ")[0]} • Q {lastSession.currentIndex + 1}/{lastSession.totalQuestions}
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-text-tertiary group-hover:text-accent group-hover:translate-x-1 transition-all" />
        </Link>
      )}

      {ownedBooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {ownedBooks.map((book) => (
            <Link
              key={book.id}
              href={`/books/${book.id}`}
              className="rounded-xl border border-border-default bg-surface-secondary p-4 hover:bg-surface-hover transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
                    {book.exam} · {book.subject}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <h3 className="text-body font-semibold text-text-primary truncate">{book.name}</h3>
                    {book.type === "NOTES" && (
                      <span className="shrink-0 px-1.5 py-0.5 rounded bg-info/10 text-info text-[9px] font-bold uppercase tracking-wider border border-info/20">
                        Notes
                      </span>
                    )}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-text-tertiary shrink-0" />
              </div>

              <div className="mt-3 flex items-center gap-2 text-[11px] text-text-secondary flex-wrap">
                {book.type === "MCQ" ? (
                  <>
                    {book.structured && (
                      <>
                        <span>{book.chapterCount} chapters</span>
                        <span className="w-0.5 h-0.5 rounded-full bg-border-default" />
                      </>
                    )}
                    <span>{book.questionCount.toLocaleString()} MCQs</span>
                  </>
                ) : (
                  <span>{book.noteCount} note units</span>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-border-default/60 flex items-center justify-between">
                <span className="text-[11px] font-medium text-text-secondary">
                  {book.type === "MCQ" ? "Open book" : "Read notes"}
                </span>
                <span className="text-[11px] font-semibold text-accent">
                  {book.type === "MCQ" ? "Start" : "Open"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border-default bg-surface-secondary p-6">
          <h2 className="text-h3 text-text-primary">No purchased books yet</h2>
          <p className="text-body-sm text-text-secondary mt-2">
            Once a purchase is approved, your books will show up here.
          </p>
          <Link href="/library" className="inline-flex mt-5">
            <Button>Explore Books</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
