import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";
import { ArrowRight, BookOpen, Lock } from "lucide-react";
import ChapterGrid from "@/components/book/ChapterGrid";
import { hasBookAccess as checkBookAccess } from "@/lib/access";
import { getCachedBook } from "@/lib/cached-queries";
import {
  getBundleIdForExam,
  getEffectiveBookPrice,
  getTotalQuestionCount,
  hasMeaningfulChapterStructure,
} from "@/lib/catalog";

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

  const hasBookAccessResult = userId ? await checkBookAccess(userId, role, bookId) : false;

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
  let bookTotals: { solved: bigint; correct: bigint; total: bigint }[] = [
    { solved: BigInt(0), correct: BigInt(0), total: BigInt(0) },
  ];

  if (userId) {
    const [chapterStatsRaw, bookTotalsRaw] = await Promise.all([
      prisma.$queryRaw<
        { chapterId: string; solved: bigint; correct: bigint; total: bigint }[]
      >`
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
      prisma.$queryRaw<[{ solved: bigint; correct: bigint; total: bigint }]>`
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
        solved: Number(r.solved),
        correct: Number(r.correct),
        total: Number(r.total),
      }])
    );
    bookTotals = bookTotalsRaw;
  }

  const totalQuestions = book.chapters.reduce((sum: number, ch: { _count: { questions: number } }) => sum + ch._count.questions, 0);
  const freeDemoChapters = book.chapters.filter((ch) => ch.isFreeDemo);
  const firstFreeChapter = freeDemoChapters[0] ?? null;
  const totalSolved   = Number(bookTotals[0]?.solved  ?? 0);
  const totalCorrect  = Number(bookTotals[0]?.correct ?? 0);
  const totalAttempts  = Number(bookTotals[0]?.total   ?? 0);
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const mastery = totalQuestions > 0 ? Math.round((totalSolved / totalQuestions) * 100) : 0;
  const hasStructuredChapters = hasMeaningfulChapterStructure(book.chapters);
  const examBundleId = getBundleIdForExam(book.subject.exam.slug);
  const bookPrice = getEffectiveBookPrice(book);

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
      {!hasBookAccessResult && (
        <section className="rounded-2xl border border-accent/20 bg-[linear-gradient(180deg,rgba(19,34,62,0.95),rgba(12,21,38,0.96))] p-5 md:p-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
                {userId ? "Unlock faster" : "Sign in and unlock faster"}
              </p>
              <h2 className="text-2xl font-black text-text-primary mt-3">
                Show the best option first, then let the user fall back to this single book.
              </h2>
              <p className="text-body text-text-secondary mt-3">
                {book.name} has {totalQuestions.toLocaleString()} MCQs.
                {freeDemoChapters.length > 0
                  ? ` Start with ${freeDemoChapters.length} free ${freeDemoChapters.length === 1 ? "chapter" : "chapters"} first, then unlock the rest only if the quality feels right.`
                  : " This book does not have a free demo chapter, so the page should make the purchase path clear without pretending there is a free start."}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                {firstFreeChapter && userId && (
                  <Link
                    href={`/books/${bookId}/chapters/${firstFreeChapter.id}/practice`}
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 transition-colors"
                  >
                    Start Free Chapter
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                {firstFreeChapter && !userId && (
                  <Link
                    href={`/login?callbackUrl=${encodeURIComponent(`/books/${bookId}`)}`}
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 transition-colors"
                  >
                    Sign In to Start Free
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                <Link
                  href={
                    userId
                      ? `/library?source=book&bookId=${bookId}&offer=FULL_ACCESS&checkout=1`
                      : `/login?callbackUrl=${encodeURIComponent(`/library?source=book&bookId=${bookId}&offer=FULL_ACCESS&checkout=1`)}`
                  }
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-accent text-white font-semibold hover:bg-accent-hover transition-colors"
                >
                  Unlock Full Access
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {examBundleId && (
                  <Link
                    href={
                      userId
                        ? `/library?source=book&bookId=${bookId}&bundleType=${examBundleId}&checkout=1`
                        : `/login?callbackUrl=${encodeURIComponent(`/library?source=book&bookId=${bookId}&bundleType=${examBundleId}&checkout=1`)}`
                    }
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-border-strong text-text-primary hover:bg-surface-hover transition-colors"
                  >
                    View {book.subject.exam.name} Pack
                  </Link>
                )}

                {bookPrice > 0 && (
                  <Link
                    href={
                      userId
                        ? `/library?source=book&bookId=${bookId}&checkout=1`
                        : `/login?callbackUrl=${encodeURIComponent(`/library?source=book&bookId=${bookId}&checkout=1`)}`
                    }
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-text-secondary hover:text-text-primary transition-colors"
                  >
                    Buy This Book for Rs. {bookPrice.toLocaleString()}
                  </Link>
                )}
              </div>

              <WhatsAppHelpLink
                message={`Hi, I need help deciding whether to buy ${book.name} or a bigger MCQ360 plan.`}
                label="Need help before buying?"
                description="Ask on WhatsApp"
                className="mt-5"
              />
            </div>

            <div className="w-full max-w-sm rounded-2xl border border-border-default bg-surface-primary/75 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-tertiary">What opens after purchase</p>
              <div className="mt-4 space-y-3 text-body-sm text-text-secondary">
                {freeDemoChapters.length > 0 && (
                  <div className="flex items-start gap-3">
                    <BookOpen className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                    <span>{freeDemoChapters.length} free {freeDemoChapters.length === 1 ? "chapter is" : "chapters are"} already available before purchase.</span>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <BookOpen className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <span>Practice starts immediately from the book without extra pricing detours.</span>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <span>Chapter navigation appears only when it is useful and structurally meaningful.</span>
                </div>
                <div className="flex items-start gap-3">
                  <BookOpen className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <span>Full Access and exam packs stay visible as better-value alternatives.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div>
        <h2 className="text-h3 text-text-primary mb-3">
          {hasStructuredChapters ? "Chapters" : "Book Access"}
          <span className="text-text-tertiary font-normal"> ({book.chapters.length})</span>
        </h2>

        {hasBookAccessResult ? (
          <ChapterGrid
            bookId={bookId}
            chapters={book.chapters.map((ch, i: number) => {
              const stats = chapterStatsMap.get(ch.id);
              const canAccess = hasBookAccessResult || ch.isFreeDemo;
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
