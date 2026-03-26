import { BUNDLE_TYPES } from "@/lib/constants";

export const HIDDEN_LIBRARY_BOOK_SLUGS = new Set(["dogar-mdcat-computer-science"]);
export const BUNDLE_OFFER_PRICES = {
  MDCAT_BUNDLE: 1299,
  ECAT_BUNDLE: 899,
  NET_BUNDLE: 749,
  FULL_ACCESS: 2499,
} as const;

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
  if (totalQuestions >= 2000) return 349;
  if (totalQuestions >= 1000) return 299;
  return 199;
}

export function getEffectiveBookPrice(book: StructuralBookLike) {
  return getTieredBookPrice(getTotalQuestionCount(book));
}

export function isHiddenFromLibraryGrouping(book: { slug?: string; name: string }) {
  if (book.slug && HIDDEN_LIBRARY_BOOK_SLUGS.has(book.slug)) return true;
  return book.name.trim().toLowerCase() === "dogar mdcat computer science";
}

export function getBundleOfferPrice(bundleId: keyof typeof BUNDLE_OFFER_PRICES | string) {
  if (bundleId in BUNDLE_OFFER_PRICES) {
    return BUNDLE_OFFER_PRICES[bundleId as keyof typeof BUNDLE_OFFER_PRICES];
  }
  return null;
}

export function getBundleOriginalPrice<T extends StructuralBookLike>(books: T[]) {
  return books.reduce((sum, book) => sum + getEffectiveBookPrice(book), 0);
}
