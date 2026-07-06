import type { AcademicGoal } from "@/types";
import { BUNDLE_TYPES } from "@/lib/constants";

export const HIDDEN_LIBRARY_BOOK_SLUGS = new Set(["dogar-mdcat-computer-science"]);
export const HIDDEN_LIBRARY_EXAM_SLUGS = new Set(["flps-mcqs-database"]);
export const MDCAT_KIPS_MOCK_BOOK_SLUGS = new Set([
  "kips-mdcat-biology",
  "kips-mdcat-chemistry",
  "kips-mdcat-physics",
  "kips-mdcat-english",
  "mcq360-mdcat-grand-mock-2-apprentices-gambit",
  "mcq360-mdcat-grand-mock-3-challengers-crucible",
  "mcq360-mdcat-grand-mock-4-conquerors-gauntlet",
  "mcq360-mdcat-grand-mock-5-champions-finale",
]);

export const BUNDLE_OFFER_PRICES = {
  MDCAT_BUNDLE: 699,
  ECAT_BUNDLE: 649,
  NET_BUNDLE: 549,
  MDCAT_KIPS_MOCK_BUNDLE: 999,
  SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE: 699,
  FULL_ACCESS: 1199,
} as const;
export const SIR_ZUHAIB_BUNDLE_BOOK_SLUGS = new Set([
  "sir-zohaib-physics-mcqs",
  "sir-zohaib-physics-notes",
]);
export const FLP_FALLBACK_PRICE = 149;
export const NET_BUNDLE_EXTRA_BOOK_SLUGS = new Set([
  "kips-fung-math",
  "kips-fung-physics",
  "net-engineering-flp-1",
  "net-engineering-flp-2",
]);
export const GOAL_EXTRA_BOOK_SLUGS: Record<AcademicGoal, Set<string>> = {
  MDCAT: new Set(),
  ECAT: new Set(["kips-fung-math", "kips-fung-physics"]),
  NET: new Set(["kips-fung-math", "kips-fung-physics"]),
};

export interface StructuralChapterLike {
  isFreeDemo?: boolean;
  _count?: {
    questions: number;
  };
}

export interface StructuralBookLike {
  id: string;
  name: string;
  slug?: string;
  price: number;
  isEnabled?: boolean;
  type?: string;
  chapters: StructuralChapterLike[];
  subject?: {
    name: string;
    exam: {
      name: string;
      slug: string;
    };
  };
}

export function hasMeaningfulChapterStructure(
  chaptersOrCount: StructuralChapterLike[] | number
) {
  const chapterCount = Array.isArray(chaptersOrCount)
    ? chaptersOrCount.length
    : chaptersOrCount;

  return chapterCount > 1;
}

export function getSeriesLabel(bookName: string) {
  const normalized = bookName.trim().toLowerCase();

  if (normalized.startsWith("kips ")) return "KIPS";
  if (normalized.startsWith("dogar ")) return "Dogar";
  if (normalized.startsWith("oetp ")) return "OETP";

  return "Series";
}

export function getBundleIdForExam(examSlug: string) {
  return Object.values(BUNDLE_TYPES).find((bundle) => bundle.examSlug === examSlug)?.id ?? null;
}

export function getRecommendedBookIds<T extends StructuralBookLike>(books: T[]) {
  return books
    .filter((book) => hasMeaningfulChapterStructure(book.chapters))
    .sort((a, b) => {
      const questionDiff = getTotalQuestionCount(b) - getTotalQuestionCount(a);
      if (questionDiff !== 0) return questionDiff;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 3)
    .map((book) => book.id);
}

export function getTotalQuestionCount(book: StructuralBookLike) {
  return book.chapters.reduce((sum, chapter) => sum + (chapter._count?.questions ?? 0), 0);
}

export function getTieredBookPrice(totalQuestions: number) {
  if (totalQuestions >= 2000) return 249;
  if (totalQuestions >= 1000) return 199;
  return 99;
}

export function getEffectiveBookPrice(book: StructuralBookLike) {
  const isFlp =
    book.subject?.name === "Mock Tests" ||
    book.slug?.startsWith("net-engineering-flp-") === true;

  if (isFlp) {
    return book.price > 0 ? book.price : FLP_FALLBACK_PRICE;
  }

  return book.price > 0 ? book.price : getTieredBookPrice(getTotalQuestionCount(book));
}

export function isHiddenFromLibraryGrouping(book: { slug?: string; name: string }) {
  if (book.slug && HIDDEN_LIBRARY_BOOK_SLUGS.has(book.slug)) return true;
  if (book.slug?.startsWith("flps-mcqs-database-")) return true;
  return book.name.trim().toLowerCase() === "dogar mdcat computer science";
}

export function isHiddenFromStorefront(book: {
  slug?: string;
  name: string;
  isEnabled?: boolean;
  subject?: { exam?: { slug?: string } };
}) {
  if (book.isEnabled === false) return true;
  if (isHiddenFromLibraryGrouping(book)) return true;
  return book.subject?.exam?.slug
    ? HIDDEN_LIBRARY_EXAM_SLUGS.has(book.subject.exam.slug)
    : false;
}

export function isBookIncludedInBundle<T extends StructuralBookLike>(
  bundleId: keyof typeof BUNDLE_TYPES | string,
  book: T
) {
  if (isHiddenFromStorefront(book)) return false;

  if (bundleId === "SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE") {
    return book.slug ? SIR_ZUHAIB_BUNDLE_BOOK_SLUGS.has(book.slug) : false;
  }

  if (book.slug && SIR_ZUHAIB_BUNDLE_BOOK_SLUGS.has(book.slug)) {
    return bundleId === "FULL_ACCESS";
  }

  if (book.type === "NOTES") return false;

  if (bundleId === "FULL_ACCESS") return true;

  if (bundleId === "MDCAT_KIPS_MOCK_BUNDLE") {
    return book.slug ? MDCAT_KIPS_MOCK_BOOK_SLUGS.has(book.slug) : false;
  }

  if (bundleId === "NET_BUNDLE") {
    return (
      book.subject?.exam.slug === "net" ||
      (book.slug ? NET_BUNDLE_EXTRA_BOOK_SLUGS.has(book.slug) : false)
    );
  }

  const bundle = BUNDLE_TYPES[bundleId as keyof typeof BUNDLE_TYPES];
  if (!bundle?.examSlug) return false;
  return book.subject?.exam.slug === bundle.examSlug;
}

export function matchesAcademicGoal<T extends StructuralBookLike>(
  book: T,
  goal: AcademicGoal
) {
  if (isHiddenFromStorefront(book)) return false;

  const examSlug = book.subject?.exam.slug?.toUpperCase();
  if (examSlug === goal) return true;

  return book.slug ? GOAL_EXTRA_BOOK_SLUGS[goal].has(book.slug) : false;
}

export function getBooksForBundle<T extends StructuralBookLike>(
  bundleId: keyof typeof BUNDLE_TYPES | string,
  books: T[]
) {
  return books.filter((book) => isBookIncludedInBundle(bundleId, book));
}

export function getBundleOfferPrice(bundleId: keyof typeof BUNDLE_OFFER_PRICES | string) {
  if (bundleId in BUNDLE_OFFER_PRICES) {
    return BUNDLE_OFFER_PRICES[bundleId as keyof typeof BUNDLE_OFFER_PRICES];
  }
  return null;
}

export function getBundleOriginalPrice<T extends StructuralBookLike>(
  books: T[],
  bundleId?: keyof typeof BUNDLE_TYPES | string
) {
  if (bundleId === "SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE") {
    return BUNDLE_TYPES.SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE.originalPrice;
  }

  if (bundleId === "MDCAT_KIPS_MOCK_BUNDLE") {
    return BUNDLE_TYPES.MDCAT_KIPS_MOCK_BUNDLE.originalPrice;
  }
  return books.reduce((sum, book) => sum + getEffectiveBookPrice(book), 0);
}
