import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpen, Crown } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getCachedChapter, getCachedBooks } from "@/lib/cached-queries";
import {
  getTotalQuestionCount,
  isHiddenFromStorefront,
  matchesAcademicGoal,
} from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import Button from "@/components/ui/Button";
import BundlePurchaseButton from "@/components/purchase/BundlePurchaseButton";
import type { AcademicGoal } from "@/types";

export const metadata: Metadata = {
  title: "Getting Started | MCQ360",
};

interface GettingStartedPageProps {
  searchParams: Promise<{
    source?: string;
    chapterId?: string;
    bookId?: string;
  }>;
}

interface DemoCard {
  href: string;
  chapterId: string;
  bookId: string;
  chapterName: string;
  bookName: string;
  examName: string;
  subjectName: string;
  bookQuestionCount: number;
  chapterQuestionCount: number;
  isSelectedReturn: boolean;
}

export default async function GettingStartedPage({ searchParams }: GettingStartedPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { source, chapterId, bookId } = await searchParams;
  const preferredGoal = session.user.academicGoals?.[0] ?? null;
  const siteSettings = await getSiteSettings();
  const disabledBookIds = new Set(siteSettings.disabledBookIds);

  const getBundleInfo = () => {
    if (preferredGoal === "MDCAT") {
      return { type: "MDCAT_BUNDLE" as const, price: siteSettings.bundlePrices.MDCAT_BUNDLE };
    }
    if (preferredGoal === "ECAT") {
      return { type: "ECAT_BUNDLE" as const, price: siteSettings.bundlePrices.ECAT_BUNDLE };
    }
    if (preferredGoal === "NET") {
      return { type: "NET_BUNDLE" as const, price: siteSettings.bundlePrices.NET_BUNDLE };
    }
    return { type: "FULL_ACCESS" as const, price: siteSettings.bundlePrices.FULL_ACCESS };
  };

  const bundleInfo = getBundleInfo();

  const selectedChapter = chapterId ? await getCachedChapter(chapterId) : null;
  const selectedDemoHref =
    selectedChapter && selectedChapter.isFreeDemo && (!bookId || selectedChapter.bookId === bookId)
      ? `/books/${selectedChapter.bookId}/chapters/${selectedChapter.id}/practice`
      : null;

  const books = await getCachedBooks();
  const visibleBooks = books
    .map((book) => ({ ...book, isEnabled: !disabledBookIds.has(book.id) }))
    .filter((book) => !isHiddenFromStorefront(book));
  const academicGoals = session.user.academicGoals ?? [];
  const matchesSelectedGoals = (goal: AcademicGoal[]) => (book: (typeof visibleBooks)[number]) =>
    goal.length === 0 || goal.some((selectedGoal) => matchesAcademicGoal(book, selectedGoal));

  const demoCards: DemoCard[] = visibleBooks
    .filter(matchesSelectedGoals(academicGoals))
    .flatMap((book) =>
      book.chapters
        .filter((chapter) => chapter.isFreeDemo)
        .map((chapter) => ({
          href: `/books/${book.id}/chapters/${chapter.id}/practice`,
          chapterId: chapter.id,
          bookId: book.id,
          chapterName: chapter.name,
          bookName: book.name,
          examName: book.subject.exam.name,
          subjectName: book.subject.name,
          bookQuestionCount: getTotalQuestionCount(book),
          chapterQuestionCount: chapter._count.questions,
          isSelectedReturn: Boolean(selectedChapter && chapter.id === selectedChapter.id),
        }))
    )
    .sort((a, b) => {
      if (a.isSelectedReturn !== b.isSelectedReturn) return a.isSelectedReturn ? -1 : 1;
      if (a.subjectName !== b.subjectName) return a.subjectName.localeCompare(b.subjectName);
      if (a.bookName !== b.bookName) return a.bookName.localeCompare(b.bookName);
      return a.chapterName.localeCompare(b.chapterName);
    });

  const primaryDemo = selectedDemoHref
    ? {
        href: selectedDemoHref,
        chapterName: selectedChapter?.name ?? "Demo Chapter",
        bookName: selectedChapter?.book.name ?? "Selected Book",
        examName: selectedChapter?.book.subject.exam.name ?? preferredGoal ?? "MCQ360",
        subjectName: selectedChapter?.book.subject.name ?? "Practice",
        questionCount: selectedChapter?._count.questions ?? 0,
      }
    : demoCards[0]
      ? {
          href: demoCards[0].href,
          chapterName: demoCards[0].chapterName,
          bookName: demoCards[0].bookName,
          examName: demoCards[0].examName,
          subjectName: demoCards[0].subjectName,
          questionCount: demoCards[0].chapterQuestionCount,
        }
      : null;

  const isGuestDemoReturn = source === "guest-demo";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="rounded-3xl border border-border-default bg-surface-secondary p-6 md:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
          {isGuestDemoReturn ? "Continue your demo" : "Pick your next step"}
        </p>
        <h1 className="mt-3 text-3xl font-black text-text-primary md:text-4xl">
          {isGuestDemoReturn
            ? "Your account is ready. Continue straight into practice."
            : "Start practice fast, or check plans fast."}
        </h1>
        <p className="mt-3 max-w-2xl text-body text-text-secondary">
          {isGuestDemoReturn
            ? "No extra setup here. Open the demo chapter you just unlocked, or choose any other demo book from your selected exam."
            : "This page stays simple on purpose. Start with any demo chapter from your selected exam, or open plans if you already know what you want."}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border-default bg-surface-primary/70 p-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-text-primary">
              {primaryDemo ? "Start Demo Chapter Practice" : "Browse Demo Chapters"}
            </h2>
            <p className="mt-2 text-body-sm text-text-secondary">
              {primaryDemo
                ? `${primaryDemo.examName} · ${primaryDemo.subjectName} · ${primaryDemo.chapterName}`
                : "No matching demo chapter was found for your current state."}
            </p>
            {primaryDemo && (
              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full border border-border-default bg-surface-secondary px-2.5 py-1 text-text-secondary">
                  {primaryDemo.bookName}
                </span>
                {primaryDemo.questionCount > 0 && (
                  <span className="rounded-full border border-border-default bg-surface-secondary px-2.5 py-1 text-text-secondary">
                    {primaryDemo.questionCount.toLocaleString()} chapter MCQs
                  </span>
                )}
              </div>
            )}
            <div className="mt-5">
              <Link href={primaryDemo?.href ?? "/library"}>
                <Button className="w-full">
                  {primaryDemo ? "Start Demo Chapter Practice" : "Browse Library"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border-default bg-surface-primary/70 p-5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
              <Crown className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-text-primary">
              {preferredGoal ? `View ${preferredGoal} Plans` : "View Plans"}
            </h2>
            <p className="mt-2 text-body-sm text-text-secondary">
              Open pricing when you want the full book, bundle, or complete access path.
            </p>
            <div className="mt-5">
              <BundlePurchaseButton
                bundleType={bundleInfo.type}
                isLoggedIn={Boolean(session?.user)}
                bankDetails={siteSettings.bankDetails}
                price={bundleInfo.price}
                mode="view"
                label={preferredGoal ? `View ${preferredGoal} Plans` : "View Plans"}
                variant="secondary"
                className="w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {demoCards.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-h3 text-text-primary">
              {preferredGoal ? `${preferredGoal} Demo Books` : "Demo Books"}
            </h2>
            <p className="text-body-sm text-text-secondary mt-1">
              All books from your selected exam that already have a free demo chapter.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {demoCards.map((card) => (
              <div
                key={`${card.bookId}:${card.chapterId}`}
                className="rounded-2xl border border-border-default bg-surface-secondary p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-tertiary">
                        {card.examName} · {card.subjectName}
                      </p>
                      {card.isSelectedReturn && (
                        <span className="rounded-full border border-accent/20 bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-accent">
                          Continue
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mt-2">{card.bookName}</h3>
                    <p className="text-body-sm text-text-secondary mt-2">
                      Demo chapter: <span className="font-semibold text-text-primary">{card.chapterName}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-full border border-border-default bg-surface-primary px-2.5 py-1 text-text-secondary">
                    {card.chapterQuestionCount.toLocaleString()} chapter MCQs
                  </span>
                  <span className="rounded-full border border-border-default bg-surface-primary px-2.5 py-1 text-text-secondary">
                    {card.bookQuestionCount.toLocaleString()} book MCQs
                  </span>
                </div>

                <div className="mt-5">
                  <Link href={card.href}>
                    <Button className="w-full">
                      Practice Demo Chapter
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
