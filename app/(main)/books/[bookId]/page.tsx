import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Lock, NotebookTabs } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ChapterGrid from "@/components/book/ChapterGrid";
import BookPurchaseSection from "@/components/book/BookPurchaseSection";
import { hasBookAccess as checkBookAccess } from "@/lib/access";
import { getCachedBook } from "@/lib/cached-queries";
import { getSiteSettings, resolvePaymentDetails } from "@/lib/settings";
import {
  getBundleIdForExam,
  getEffectiveBookPrice,
  getTotalQuestionCount,
  hasMeaningfulChapterStructure,
} from "@/lib/catalog";
import { hasNotesForBook } from "@/lib/teacher-notes";

const baseUrl = "https://mcq360.com";

interface BookDetailPageProps {
  params: Promise<{ bookId: string }>;
}

export async function generateMetadata({ params }: BookDetailPageProps): Promise<Metadata> {
  const { bookId } = await params;
  
  try {
    const book = await getCachedBook(bookId);

    if (!book) {
      return {
        title: "Book Not Found | MCQ360",
      };
    }

    const examName = book.subject.exam.name;
    const subjectName = book.subject.name;
    const totalChapters = book.chapters.length;
    const totalQuestions = getTotalQuestionCount(book);

    if (book.type === "NOTES") {
      const notesCount = book._count?.notes ?? 0;
      return {
        title: `${book.name} | ${subjectName} ${examName} Notes | MCQ360`,
        description: `Read ${notesCount} digital note units from ${book.name} for ${examName} ${subjectName}. Teacher-authored notes with formulas, examples, and revision points.`,
        openGraph: {
          title: `${book.name} - ${subjectName} ${examName} Notes`,
          description: `${notesCount} digital note units for ${examName} ${subjectName}.`,
          url: `${baseUrl}/books/${bookId}`,
          type: "website",
          locale: "en_PK",
          images: [
            {
              url: `${baseUrl}/og-image.png`,
              width: 1200,
              height: 630,
              alt: `${book.name} - MCQ360`,
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: `${book.name} - ${subjectName} Notes`,
          description: `${notesCount} digital note units for ${examName}.`,
          images: [`${baseUrl}/og-image.png`],
        },
        alternates: {
          canonical: `${baseUrl}/books/${bookId}`,
        },
      };
    }

    return {
      title: `${book.name} MCQs | ${subjectName} ${examName} Practice | MCQ360`,
      description: `Practice ${totalQuestions.toLocaleString()} MCQs from ${book.name} for ${examName} ${subjectName}. ${totalChapters} chapters with instant feedback and detailed explanations.`,
      keywords: [
        `${book.name.toLowerCase()} mcqs`,
        `${subjectName.toLowerCase()} mcqs for ${examName.toLowerCase()}`,
        `${examName.toLowerCase()} preparation`,
        "chapter wise MCQs",
        "entry test pakistan",
      ],
      openGraph: {
        title: `${book.name} - ${subjectName} ${examName} MCQs`,
        description: `${totalQuestions.toLocaleString()} MCQs in ${totalChapters} chapters.`,
        url: `${baseUrl}/books/${bookId}`,
        type: "website",
        locale: "en_PK",
        images: [
          {
            url: `${baseUrl}/og-image.png`,
            width: 1200,
            height: 630,
            alt: `${book.name} - MCQ360`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${book.name} - ${subjectName} MCQs`,
        description: `${totalQuestions.toLocaleString()} MCQs for ${examName}.`,
        images: [`${baseUrl}/og-image.png`],
      },
      alternates: {
        canonical: `${baseUrl}/books/${bookId}`,
      },
    };
  } catch (error) {
    console.error("Error generating metadata for book:", error);
    return {
      title: "MCQ Book | MCQ360",
      description: "Practice MCQs for MDCAT & ECAT",
    };
  }
}

export default async function BookDetailPage({ params }: BookDetailPageProps) {
  const session = await getServerSession(authOptions);
  const { bookId } = await params;
  const userId = session?.user?.id;
  const role = session?.user?.role || "USER";

  const book = await getCachedBook(bookId);
  if (!book) notFound();

  // If this is a NOTES book, redirect to its dedicated notes list view
  if (book.type === "NOTES") {
    redirect(`/books/${bookId}/notes`);
  }

  const hasBookAccessResult = userId ? await checkBookAccess(userId, role, bookId) : false;
  const siteSettings = await getSiteSettings();
  const canUseBook = hasBookAccessResult || siteSettings.allBooksFree;

  // Get active practice sessions (only if logged in)
  let activeSessionMap = new Map<
    string,
    { chapterId: string; currentIndex: number; totalQuestions: number }
  >();
  if (userId) {
    const activeSessions = await prisma.practiceSession.findMany({
      where: {
        userId,
        isComplete: false,
        chapter: { bookId },
      },
      select: { chapterId: true, currentIndex: true, totalQuestions: true },
    });
    activeSessionMap = new Map(activeSessions.map((s) => [s.chapterId, s]));
  }

  // Get per-chapter + book-level attempt stats via DB aggregation (only if logged in)
  let chapterStatsMap = new Map<string, { solved: number; correct: number; total: number }>();
  let totalSolved = 0;
  let totalCorrect = 0;
  let totalAttempts = 0;

  if (userId) {
    try {
      const [chapterStatsRaw, bookTotalsRaw] = await Promise.all([
        prisma.$queryRaw<any[]>`
          SELECT
            q."chapterId",
            COUNT(DISTINCT ua."questionId")               AS solved,
            COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
            COUNT(*)                                       AS total
          FROM "UserAttempt" ua
          JOIN "Question" q  ON q.id  = ua."questionId"
          JOIN "Chapter"  ch ON ch.id = q."chapterId"
          WHERE ua."userId" = ${userId}
            AND ch."bookId" = ${bookId}
          GROUP BY q."chapterId"
        `,
        prisma.$queryRaw<any[]>`
          SELECT
            COUNT(DISTINCT ua."questionId")               AS solved,
            COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
            COUNT(*)                                       AS total
          FROM "UserAttempt" ua
          JOIN "Question" q  ON q.id  = ua."questionId"
          JOIN "Chapter"  ch ON ch.id = q."chapterId"
          WHERE ua."userId" = ${userId}
            AND ch."bookId" = ${bookId}
        `,
      ]);
      
      chapterStatsMap = new Map(
        chapterStatsRaw.map((r) => [r.chapterId, {
          solved: Number(r.solved ?? 0),
          correct: Number(r.correct ?? 0),
          total: Number(r.total ?? 0),
        }])
      );

      if (bookTotalsRaw?.[0]) {
        totalSolved = Number(bookTotalsRaw[0].solved ?? 0);
        totalCorrect = Number(bookTotalsRaw[0].correct ?? 0);
        totalAttempts = Number(bookTotalsRaw[0].total ?? 0);
      }
    } catch (error) {
      console.error("Error fetching attempt stats:", error);
    }
  }

  const totalQuestions = book.chapters.reduce((sum: number, ch: { _count: { questions: number } }) => sum + ch._count.questions, 0);
  const freeDemoChapters = book.chapters.filter((ch) => ch.isFreeDemo);
  const firstFreeChapter = freeDemoChapters[0] ?? null;
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const mastery = totalQuestions > 0 ? Math.round((totalSolved / totalQuestions) * 100) : 0;
  const hasStructuredChapters = hasMeaningfulChapterStructure(book.chapters);
  const examBundleId = getBundleIdForExam(book.subject.exam.slug);
  const bookPrice = getEffectiveBookPrice(book);
  const hasNotes = await hasNotesForBook(book.slug);
  const paymentDetails = resolvePaymentDetails(siteSettings, book);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-caption" aria-label="Breadcrumb">
        <Link href="/my-library" className="text-text-secondary hover:text-text-primary transition-colors">
          My Library
        </Link>
        <span className="text-text-tertiary" aria-hidden="true">/</span>
        <span className="text-text-primary font-medium">{book.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-baseline justify-between">
        <h1 className="text-h1 text-text-primary">{book.name}</h1>
        <Badge variant="neutral">{book.subject.exam.name} · {book.subject.name}</Badge>
      </div>

      {/* Stat bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "TOTAL MCQs", value: totalQuestions.toLocaleString() },
          { label: "SOLVED", value: totalSolved.toLocaleString() },
          { label: "ACCURACY", value: `${overallAccuracy}%` },
          { label: "MASTERY", value: `${mastery}%` },
        ].map((s) => (
          <div key={s.label} className="bg-surface-secondary rounded-lg p-4 border border-border-default border-l-[4px] border-accent shadow-sm">
            <p className="text-[10px] font-bold tracking-wider text-text-tertiary uppercase">{s.label}</p>
            <p className="text-2xl font-black text-text-primary mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Upsell banner for locked books */}
      {!canUseBook && (
        <BookPurchaseSection
          bookId={bookId}
          bookName={book.name}
          bookPrice={bookPrice}
          totalQuestions={totalQuestions}
          freeDemoCount={freeDemoChapters.length}
          firstFreeChapterId={firstFreeChapter?.id ?? null}
          examName={book.subject.exam.name}
          examBundleId={examBundleId}
          isLoggedIn={Boolean(userId)}
          userId={userId ?? null}
          bankDetails={paymentDetails}
        />
      )}

      {siteSettings.allBooksFree && (
        <section className="rounded-2xl border border-accent/20 bg-surface-secondary p-5 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Free mode</p>
              <h2 className="mt-2 text-h3 text-text-primary">
                {userId ? "This book is unlocked right now" : "Sign in to continue this book"}
              </h2>
              <p className="mt-2 text-body-sm text-text-secondary">
                {userId
                  ? "Choose any chapter below and start practice or test without purchase steps."
                  : "Free mode is active, but progress and sessions still need an account. Sign in once and start directly from this book."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {userId ? (
                <Link href={firstFreeChapter ? `/books/${bookId}/chapters/${firstFreeChapter.id}/practice` : "#"}>
                  <Button>{firstFreeChapter ? "Start First Chapter" : "Open Chapters"}</Button>
                </Link>
              ) : (
                <Link href={`/login?callbackUrl=${encodeURIComponent(`/books/${bookId}`)}`}>
                  <Button>Sign In to Continue</Button>
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {hasNotes && (
        <div className="rounded-2xl border border-border-default bg-surface-secondary p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-accent/8 px-3 py-1 text-caption font-semibold text-accent">
                <NotebookTabs className="h-3.5 w-3.5" />
                Teacher Notes
              </div>
              <h2 className="text-h2 text-text-primary">Read the chapter notes for this book</h2>
              <p className="max-w-2xl text-body text-text-secondary">
                Open the teacher-authored notes in a digital reading layout with formulas, examples, and revision points grouped by unit.
              </p>
            </div>
            <Link
              href={`/books/${bookId}/notes`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-body font-semibold text-text-inverse transition-colors hover:bg-accent-hover"
            >
              <NotebookTabs className="h-4 w-4" />
              Open Notes
            </Link>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-h3 text-text-primary mb-3">
          {hasStructuredChapters ? "Chapters" : "Book Access"}
          <span className="text-text-tertiary font-normal"> ({book.chapters.length})</span>
        </h2>

        {canUseBook ? (
          <ChapterGrid
            bookId={bookId}
            chapters={book.chapters.map((ch, i: number) => {
              const stats = chapterStatsMap.get(ch.id);
              const canAccess = canUseBook || ch.isFreeDemo;
              const solved = stats?.solved || 0;
              const accuracy = stats && stats.total > 0
                ? Math.round((stats.correct / stats.total) * 100) : null;
              const progress = ch._count.questions > 0
                ? Math.round((solved / ch._count.questions) * 100) : 0;

              const resumeSession = activeSessionMap.get(ch.id) ?? null;

              return {
                id: ch.id,
                name: ch.name,
                index: i + 1,
                questionCount: ch._count.questions,
                isFreeDemo: ch.isFreeDemo,
                canAccess,
                solved,
                progress,
                accuracy,
                resumeSession,
              };
            })}
          />
        ) : hasStructuredChapters ? (
          <div className="rounded-2xl border border-border-default bg-surface-secondary overflow-hidden">
            <div className="px-5 py-4 border-b border-border-default">
              <p className="text-body text-text-secondary">
                {freeDemoChapters.length > 0
                  ? `Free chapters are available below. Start there first, then unlock the book only when you need the locked chapters.`
                  : "Preview the book structure first. Practice and test controls stay hidden until the user can actually use them."}
              </p>
            </div>
            <div className="divide-y divide-border-default">
              {book.chapters.map((chapter, index: number) => {
                const canTryDemo = Boolean(userId && chapter.isFreeDemo);
                const demoHref = `/books/${bookId}/chapters/${chapter.id}/practice`;

                return (
                  <div key={chapter.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
                          Ch {index + 1}
                        </span>
                        {chapter.isFreeDemo && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent border border-accent/20">
                            {userId ? "Demo available" : "Demo after sign-in"}
                          </span>
                        )}
                      </div>
                      <p className="text-body font-semibold text-text-primary mt-1">{chapter.name}</p>
                      <p className="text-body-sm text-text-secondary mt-1">
                        {chapter._count.questions.toLocaleString()} MCQs
                      </p>
                    </div>

                    {canTryDemo ? (
                      <Link
                        href={demoHref}
                        className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-border-strong text-text-primary hover:bg-surface-hover transition-colors"
                      >
                        Try Demo
                      </Link>
                    ) : (
                      <div className="inline-flex items-center gap-2 text-body-sm text-text-tertiary">
                        <Lock className="h-4 w-4" />
                        Locked
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border-default bg-surface-secondary p-5 md:p-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
                Single collection format
              </p>
              <h3 className="text-xl font-bold text-text-primary mt-2">
                This book is currently best understood as one MCQ collection, not a chapter-by-chapter navigator.
              </h3>
              <p className="text-body text-text-secondary mt-3">
                Showing a single chapter card here creates the wrong mental model. For now, keep the page focused on value, pricing, and total question volume instead of a fake chapter interface.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-border-default bg-surface-primary text-body font-semibold text-text-primary">
                <BookOpen className="h-4 w-4 text-accent" />
                {totalQuestions.toLocaleString()} MCQs in {book.name}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
