export interface PersistedQuestionResult {
  selectedOption: string;
  isCorrect: boolean;
  correctOption: string;
  explanation: string | null;
  timeTakenMs: number;
}

export interface PersistedPracticeSession {
  version: 1;
  chapterId: string;
  bookId: string;
  chapterName: string;
  bookName: string;
  totalQuestions: number;
  currentIndex: number;
  stats: { correct: number; incorrect: number; skipped: number };
  results: [number, PersistedQuestionResult][];
  skippedIndices?: number[];
  elapsedMs: number;
  savedAt: number;
  isComplete: boolean;
}

const STALE_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function storageKey(userId: string, chapterId: string) {
  return `practice_session_v1_${userId}_${chapterId}`;
}

export function loadSession(
  userId: string,
  chapterId: string
): PersistedPracticeSession | null {
  try {
    const raw = localStorage.getItem(storageKey(userId, chapterId));
    if (!raw) return null;

    const session: PersistedPracticeSession = JSON.parse(raw);

    if (session.version !== 1) return null;
    if (session.isComplete) return null;
    if (Date.now() - session.savedAt > STALE_THRESHOLD_MS) {
      localStorage.removeItem(storageKey(userId, chapterId));
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function saveSessionLocally(
  userId: string,
  session: PersistedPracticeSession
): void {
  try {
    localStorage.setItem(
      storageKey(userId, session.chapterId),
      JSON.stringify(session)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSessionLocally(
  userId: string,
  chapterId: string
): void {
  try {
    localStorage.removeItem(storageKey(userId, chapterId));
  } catch {
    // Ignore
  }
}
