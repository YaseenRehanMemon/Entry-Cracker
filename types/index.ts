export type Role = "USER" | "ADMIN";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type AttemptMode = "PRACTICE" | "TEST";
export type TestStatus = "IN_PROGRESS" | "COMPLETED";
export type PracticePhase = "answering" | "revealed";
export type PurchaseStatus = "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";

export interface PurchaseInfo {
  id: string;
  bookId: string | null;
  bundleType: string | null;
  amount: number;
  status: PurchaseStatus;
  screenshotUrl: string;
  rejectionNote: string | null;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  approvedAt: string | null;
  bookName?: string;
  bundleLabel?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface QuestionOption {
  id: string;
  key: string;
  text: string;
  isCorrect?: boolean;
}

export interface QuestionWithOptions {
  id: string;
  questionText: string;
  difficulty: Difficulty;
  options: QuestionOption[];
  explanation1?: string | null;
  explanation2?: string | null;
  tags?: { tag: { name: string } }[];
  examHistory?: { examName: string; year: number; session?: string | null }[];
}

export interface PracticeState {
  questions: QuestionWithOptions[];
  currentIndex: number;
  phase: PracticePhase;
  selectedOption: string | null;
  isCorrect: boolean | null;
  correctOption: string | null;
  explanation1: string | null;
  explanation2: string | null;
  showExplanation: boolean;
  stats: { correct: number; incorrect: number; skipped: number };
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  isComplete: boolean;
}

export interface TestState {
  sessionId: string | null;
  questions: QuestionWithOptions[];
  answers: Map<string, string>;
  flagged: Set<string>;
  currentIndex: number;
  status: "idle" | "loading" | "active" | "submitting" | "completed";
  results: {
    score: number;
    correct: number;
    total: number;
    answered: number;
  } | null;
  error: string | null;
}

export interface BookWithProgress {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverColor: string;
  subject: string;
  exam: string;
  chapterCount: number;
  hasAccess: boolean;
  totalQuestions?: number;
  attemptedQuestions?: number;
  accuracy?: number;
}

export interface ChapterWithStats {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isFreeDemo: boolean;
  _count: { questions: number };
  solvedCount?: number;
  accuracy?: number;
}
