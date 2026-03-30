import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, Crown, Sparkles } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getCachedBooks } from "@/lib/cached-queries";
import { getUserAccessibleBookIds } from "@/lib/access";
import {
  getEffectiveBookPrice,
  getSeriesLabel,
  getTotalQuestionCount,
  hasMeaningfulChapterStructure,
  isHiddenFromStorefront,
  matchesAcademicGoal,
} from "@/lib/catalog";
import Button from "@/components/ui/Button";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";
import type { AcademicGoal } from "@/types";

export const metadata: Metadata = {
  title: "Getting Started | MCQ360",
};

export default async function GettingStartedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const role = session.user.role || "USER";
  const preferredGoal = session.user.academicGoals?.[0] ?? null;
  const plansHref =
    preferredGoal === "MDCAT"
      ? "/pricing?source=getting-started&bundleType=MDCAT_BUNDLE"
      : preferredGoal === "ECAT"
        ? "/pricing?source=getting-started&bundleType=ECAT_BUNDLE"
        : preferredGoal === "NET"
          ? "/pricing?source=getting-started&bundleType=NET_BUNDLE"
          : "/pricing?source=getting-started&offer=FULL_ACCESS";

  const [books, accessibleIds] = await Promise.all([
    getCachedBooks(),
    getUserAccessibleBookIds(userId, role),
  ]);

  const visibleBooks = books.filter((book) => !isHiddenFromStorefront(book));
  const academicGoals = session.user.academicGoals ?? [];
  const matchesSelectedGoals = (goal: AcademicGoal[]) => (book: (typeof visibleBooks)[number]) =>
    goal.length === 0 || goal.some((selectedGoal) => matchesAcademicGoal(book, selectedGoal));

  const freeDemoBooks = visibleBooks
    .filter(matchesSelectedGoals(academicGoals))
    .map((book) => {
      const freeChapters = book.chapters.filter((chapter) => chapter.isFreeDemo);
      const firstFreeChapter = freeChapters[0] ?? null;

      return {
        id: book.id,
        name: book.name,
        exam: book.subject.exam.name,
        subject: book.subject.name,
        seriesLabel: getSeriesLabel(book.name),
        totalQuestions: getTotalQuestionCount(book),
        hasAccess: accessibleIds.has(book.id),
        price: getEffectiveBookPrice(book),
        freeChapters,
        firstFreeChapter,
        hasMeaningfulChapterStructure: hasMeaningfulChapterStructure(book.chapters),
      };
    })
    .filter((book) => book.firstFreeChapter && !book.hasAccess)
    .sort((a, b) => {
      if (b.freeChapters.length !== a.freeChapters.length) return b.freeChapters.length - a.freeChapters.length;
      if (b.totalQuestions !== a.totalQuestions) return b.totalQuestions - a.totalQuestions;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 6);

  const unlockedBooks = visibleBooks
    .filter((book) => {
      if (!accessibleIds.has(book.id)) return false;
      return matchesSelectedGoals(academicGoals)(book);
    })
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-border-default bg-surface-secondary p-6 md:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent">Getting started</p>
        <h1 className="text-3xl md:text-4xl font-black text-text-primary mt-3">
          Start with real free practice, then upgrade only when you hit a locked boundary.
        </h1>
        <p className="text-body text-text-secondary mt-3 max-w-3xl">
          Your account is ready. The fastest first step is to solve a free demo chapter, understand the interface, and only then decide whether you want a book, an exam pack, or full access.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border-default bg-surface-primary/70 p-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-body font-semibold text-text-primary mt-4">Start free</h2>
            <p className="text-body-sm text-text-secondary mt-2">
              Pick a demo chapter and begin solving immediately.
            </p>
          </div>
          <div className="rounded-2xl border border-border-default bg-surface-primary/70 p-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="text-body font-semibold text-text-primary mt-4">Browse books</h2>
            <p className="text-body-sm text-text-secondary mt-2">
              Compare subjects, chapter structure, and question volume before buying.
            </p>
          </div>
          <div className="rounded-2xl border border-border-default bg-surface-primary/70 p-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <ClipboardList className="h-5 w-5" />
            </div>
            <h2 className="text-body font-semibold text-text-primary mt-4">Mock tests later</h2>
            <p className="text-body-sm text-text-secondary mt-2">
              Full-length papers stay available separately once you want exam-level simulation.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={freeDemoBooks[0]?.firstFreeChapter ? `/books/${freeDemoBooks[0].id}/chapters/${freeDemoBooks[0].firstFreeChapter.id}/practice` : "/library"}>
            <Button>
              Start Free Practice <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/library">
            <Button variant="secondary">Browse Library</Button>
          </Link>
          <Link href={plansHref}>
            <Button variant="secondary">
              {preferredGoal ? `See ${preferredGoal} Plans` : "See Plans"} <Crown className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <WhatsAppHelpLink
          message={`Hi, I need help getting started with ${preferredGoal ?? "MCQ360"}.`}
          label="Need help before you start?"
          description="Ask on WhatsApp"
          className="mt-6"
        />
      </section>

      {freeDemoBooks.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">Free demo chapters</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              These books already have free chapters available. Start here before you think about payment.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {freeDemoBooks.map((book) => (
              <div key={book.id} className="rounded-2xl border border-border-default bg-surface-secondary p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
                      {book.exam} · {book.subject}
                    </p>
                    <h3 className="text-xl font-bold text-text-primary mt-2">{book.name}</h3>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                      <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent border border-accent/20 font-semibold">
                        {book.freeChapters.length} free {book.freeChapters.length === 1 ? "chapter" : "chapters"}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-surface-primary border border-border-default text-text-secondary font-medium">
                        {book.totalQuestions.toLocaleString()} MCQs
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-surface-primary border border-border-default text-text-secondary font-medium">
                        {book.seriesLabel}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-text-tertiary">Locked price</p>
                    <p className="text-body font-semibold text-text-primary mt-1">Rs. {book.price.toLocaleString()}</p>
                  </div>
                </div>

                <p className="text-body-sm text-text-secondary mt-4">
                  Start with <span className="font-semibold text-text-primary">{book.firstFreeChapter?.name}</span> and continue into the full book only if the content feels right.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={`/books/${book.id}/chapters/${book.firstFreeChapter?.id}/practice`}>
                    <Button size="sm">
                      Start Free Chapter <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/books/${book.id}`}>
                    <Button size="sm" variant="secondary">View Book</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {unlockedBooks.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">Already unlocked for you</h2>
            <p className="text-body-sm text-text-secondary mt-1">
              These books are already accessible. Jump straight in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {unlockedBooks.map((book) => (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                className="rounded-2xl border border-border-default bg-surface-secondary p-5 hover:bg-surface-hover transition-colors"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
                  {book.subject.exam.name} · {book.subject.name}
                </p>
                <h3 className="text-body font-semibold text-text-primary mt-2">{book.name}</h3>
                <p className="text-body-sm text-text-secondary mt-3">
                  {getTotalQuestionCount(book).toLocaleString()} MCQs
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
