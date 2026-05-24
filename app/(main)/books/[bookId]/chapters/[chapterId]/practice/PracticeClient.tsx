"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import usePracticeMode from "@/hooks/usePracticeMode";
import useTimer from "@/hooks/useTimer";
import MCQOption from "@/components/ui/MCQOption";
import MathText from "@/components/ui/MathTextDynamic";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import Timer from "@/components/ui/Timer";
import ResumePrompt from "@/components/ui/ResumePrompt";
import { loadSession, type PersistedPracticeSession } from "@/lib/practiceSession";
import BookmarkButton from "@/components/ui/BookmarkButton";
import { QuestionReportModal } from "@/components/ui/modals";
import {
  ArrowLeft,
  ArrowRight,
  SkipForward,
  Loader2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertTriangle,
  X,
  Sparkles,
  Save,
  ChevronRight,
} from "lucide-react";
import type { QuestionWithOptions } from "@/types";
import { pickExplanation, formatDuration } from "@/lib/utils";
import QuestionReviewCard from "@/components/ui/QuestionReviewCard";

interface PracticeClientProps {
  bookId: string;
  chapterId: string;
  userId: string;
  initialQuestions: QuestionWithOptions[];
  initialTotalQuestions: number;
  initialTotalPages: number;
  initialChapterName: string;
  initialBookName: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD" | null;
  noteLink?: {
    href: string;
    label: string;
  } | null;
  dbSession?: {
    id: string;
    currentIndex: number;
    totalQuestions: number;
    correctCount: number;
    incorrectCount: number;
    skippedCount: number;
    elapsedMs: number;
    isComplete: boolean;
    results?: any;
    startedAt: string;
    lastActiveAt: string;
  } | null;
}

export default function PracticeClient({
  bookId,
  chapterId,
  userId,
  initialQuestions,
  initialTotalQuestions,
  initialTotalPages,
  initialChapterName,
  initialBookName,
  difficulty,
  noteLink,
  dbSession,
}: PracticeClientProps) {
  const router = useRouter();
  const PAGE_SIZE = 20;

  const [questions, setQuestions] = useState<QuestionWithOptions[]>(initialQuestions);
  const [totalQuestions] = useState(initialTotalQuestions);
  const [totalPages] = useState(initialTotalPages);
  const [chapterName] = useState(initialChapterName);
  const [bookName] = useState(initialBookName);
  
  const prefetchedRef = useRef<Set<number>>(new Set([1]));
  const retryCountRef = useRef<Map<number, number>>(new Map());
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  // Resume flow state
  const [resumeDecision, setResumeDecision] = useState<"pending" | "prompt" | "resume" | "fresh">("pending");
  const [savedSession, setSavedSession] = useState<PersistedPracticeSession | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const timer = useTimer({
    mode: "stopwatch",
    initialMs: 0, // Will be set after resume decision
  });

  const fetchPage = useCallback(async (pageNum: number) => {
    const params = new URLSearchParams({
      mode: "practice",
      page: String(pageNum),
      pageSize: String(PAGE_SIZE),
    });
    if (difficulty) {
      params.set("difficulty", difficulty);
    }
    const res = await fetch(
      `/api/chapters/${chapterId}/questions?${params.toString()}`
    );
    if (!res.ok) throw new Error("Failed to load");
    return res.json();
  }, [chapterId, difficulty]);

  useEffect(() => {
    // Check for saved session on mount
    const existing = loadSession(userId, chapterId);
    
    if (!difficulty && existing && existing.totalQuestions === initialTotalQuestions) {
      // Prefer localStorage (has full results map)
      setSavedSession(existing);
      setResumeDecision("prompt");
    } else if (!difficulty && dbSession && !dbSession.isComplete && (dbSession.currentIndex > 0 || (dbSession.results && dbSession.results.length > 0))) {
      // Fallback to DB session (cross-device sync)
      const dbToSession: PersistedPracticeSession = {
        version: 1,
        chapterId,
        bookId,
        chapterName: initialChapterName,
        bookName: initialBookName,
        totalQuestions: dbSession.totalQuestions,
        currentIndex: dbSession.currentIndex,
        stats: {
          correct: dbSession.correctCount,
          incorrect: dbSession.incorrectCount,
          skipped: dbSession.skippedCount,
        },
        results: dbSession.results || [],
        skippedIndices: [],
        elapsedMs: dbSession.elapsedMs,
        savedAt: Date.now(),
        isComplete: false,
      };
      setSavedSession(dbToSession);
      setResumeDecision("prompt");
    } else {
      setResumeDecision("fresh");
    }
  }, [userId, chapterId, initialTotalQuestions, dbSession, bookId, initialChapterName, initialBookName, difficulty]);

  // Start timer once decision is made (not during prompt)
  useEffect(() => {
    if (resumeDecision === "fresh") {
      timer.start();
    } else if (resumeDecision === "resume" && savedSession) {
      timer.reset(savedSession.elapsedMs);
      timer.start();
    }
  }, [resumeDecision, savedSession, timer]);

  const initialSession = resumeDecision === "resume" ? savedSession : null;
  const initialElapsedMs = resumeDecision === "resume" && savedSession ? savedSession.elapsedMs : 0;

  const practice = usePracticeMode({
    questions,
    totalQuestions,
    chapterId,
    bookId,
    chapterName,
    bookName,
    userId,
    initialSession,
    initialElapsedMs,
  });

  useEffect(() => {
    practice.updateElapsedMs(timer.timeMs);
  }, [practice, timer.timeMs]);

  // Prefetch next page based on current question index (with retry on failure)
  useEffect(() => {
    const currentPage = Math.floor(practice.currentIndex / PAGE_SIZE) + 1;
    const nextPage = currentPage + 1;

    if (nextPage <= totalPages && !prefetchedRef.current.has(nextPage)) {
      prefetchedRef.current.add(nextPage);
      fetchPage(nextPage)
        .then((data) => {
          setQuestions((prev) => [...prev, ...data.questions]);
          retryCountRef.current.delete(nextPage);
        })
        .catch(() => {
          prefetchedRef.current.delete(nextPage);
          const retries = retryCountRef.current.get(nextPage) || 0;
          if (retries < 3) {
            retryCountRef.current.set(nextPage, retries + 1);
            retryTimerRef.current = setTimeout(() => {
              setRetryTick((t) => t + 1);
            }, 1000 * Math.pow(2, retries)); // 1s, 2s, 4s
          }
        });
    }

    return () => {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [practice.currentIndex, totalPages, retryTick, fetchPage]);

  // On restore from a high currentIndex, fetch all needed pages
  const hasRestoredPages = useRef(false);
  useEffect(() => {
    if (resumeDecision !== "resume" || !savedSession || hasRestoredPages.current || totalPages === 0) return;
    hasRestoredPages.current = true;

    const targetPage = Math.floor(savedSession.currentIndex / PAGE_SIZE) + 1;
    if (targetPage <= 1) return;

    async function fetchNeededPages() {
      for (let p = 2; p <= Math.min(targetPage + 1, totalPages); p++) {
        if (prefetchedRef.current.has(p)) continue;
        prefetchedRef.current.add(p);
        try {
          const data = await fetchPage(p);
          setQuestions((prev) => [...prev, ...data.questions]);
        } catch {
          prefetchedRef.current.delete(p);
        }
      }
    }
    fetchNeededPages();
  }, [resumeDecision, savedSession, totalPages, fetchPage]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (practice.phase === "answering") {
        const keys = ["a", "b", "c", "d"];
        const idx = keys.indexOf(e.key.toLowerCase());
        if (idx !== -1 && practice.currentQuestion?.options[idx]) {
          practice.answerQuestion(practice.currentQuestion.options[idx].key, timer.timeMs);
        }
      }
      if (e.key === "ArrowRight") {
        if (practice.phase === "revealed") practice.nextQuestion();
      }
      if (e.key === "ArrowLeft") {
        practice.previousQuestion();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [practice, timer.timeMs]);

  // Body scroll lock
  useEffect(() => {
    if (practice.isComplete) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [practice.isComplete]);

  const chapterDisplayName = chapterName ? chapterName.split(" - ")[0] : "Back";
  const chapterListUrl = `/books/${bookId}`;

  // Resume prompt
  if (resumeDecision === "prompt" && savedSession) {
    return (
      <ResumePrompt
        session={savedSession}
        onResume={() => setResumeDecision("resume")}
        onStartFresh={() => {
          practice.clearSession();
          setSavedSession(null);
          setResumeDecision("fresh");
        }}
      />
    );
  }

  // Wait for decision
  if (resumeDecision === "pending") {
    return (
      <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  // ── REVIEW MODE ──
  if (practice.isComplete) {
    return (
      <ReviewScreen
        questions={questions}
        totalQuestions={totalQuestions}
        results={practice.results}
        reviewExplanations={practice.reviewExplanations}
        stats={practice.stats}
        totalTimeMs={timer.timeMs}
        chapterDisplayName={chapterDisplayName}
        chapterListUrl={chapterListUrl}
      />
    );
  }

  const q = practice.currentQuestion;
  if (!q && !practice.waitingForNextPage) return null;

  const getOptionState = (optKey: string) => {
    if (practice.phase === "revealed") {
      if (optKey === practice.correctOption) return "correct" as const;
      if (optKey === practice.selectedOption && !practice.isCorrect) return "wrong" as const;
      return "default" as const;
    }
    return "default" as const;
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 glass-effect border-b border-border-default/30">
        <div className="max-w-[720px] mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => router.push(chapterListUrl)}
              className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer font-medium shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline truncate max-w-[120px]">{chapterDisplayName}</span>
            </button>
            <span className="text-body-sm font-semibold text-text-primary px-2 py-0.5 rounded-lg bg-surface-tertiary">
              {practice.currentIndex + 1}/{practice.totalQuestions}
            </span>
            {noteLink ? (
              <Link
                href={noteLink.href}
                className="hidden lg:inline-flex items-center rounded-full border border-border-default/50 bg-surface-secondary/60 px-2.5 py-0.5 text-caption text-accent hover:border-accent/40 transition-colors"
              >
                Notes
              </Link>
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Timer timeMs={timer.timeMs} />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                timer.pause();
                practice.saveAndQuit();
                router.push(chapterListUrl);
              }}
              className="text-text-secondary"
            >
              <Save className="h-4 w-4" /> <span className="hidden sm:inline">Save &amp; Quit</span>
            </Button>
            <button
              onClick={() => router.push(chapterListUrl)}
              className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer p-1"
              title="Exit Practice"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <ProgressBar
          value={practice.currentIndex + 1}
          max={practice.totalQuestions}
          className="h-0.5"
        />
      </div>

      {/* Content */}
      <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {practice.waitingForNextPage ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-5 w-5 animate-spin text-accent" />
            <span className="ml-2 text-body-sm text-text-secondary">Loading more questions...</span>
          </div>
        ) : q ? (
        <>
        <div className="animate-question-enter" key={practice.currentIndex}>
          {/* Meta row: tags + difficulty + exam history */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Badge
              variant={
                q.difficulty === "EASY" ? "success" : q.difficulty === "HARD" ? "error" : "warning"
              }
            >
              {q.difficulty}
            </Badge>
            {q.tags && q.tags.filter((t) => t.tag).length > 0 && (
              <>
                <span className="w-0.5 h-3 bg-border-default rounded-full" />
                {q.tags
                  .filter((t) => t.tag)
                  .slice(0, 3)
                  .map((t) => (
                    <span
                      key={t.tag.name}
                      className="text-caption text-text-secondary bg-surface-tertiary px-2 py-0.5 rounded-md font-medium"
                    >
                      {t.tag.name}
                    </span>
                  ))}
              </>
            )}
            {q.examHistory && q.examHistory.length > 0 && (
              <>
                <span className="w-0.5 h-3 bg-border-default rounded-full hidden sm:block" />
                <span className="text-caption text-text-tertiary hidden sm:inline">
                  {q.examHistory.map((h) => `${h.examName} ${h.year}`).join(", ")}
                </span>
              </>
            )}
          </div>

          {/* Question card */}
          <div className="rounded-2xl glass-effect border border-border-default/20 p-5 sm:p-6 mb-6">
            <div className="text-body sm:text-body-lg text-text-primary leading-relaxed">
              <MathText text={q.questionText} />
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {q.options.map((opt) => (
              <MCQOption
                key={opt.key}
                optionKey={opt.key}
                text={opt.text}
                state={getOptionState(opt.key)}
                onClick={() => practice.answerQuestion(opt.key, timer.timeMs)}
                disabled={practice.phase === "revealed"}
              />
            ))}
          </div>
        </div>

        {/* Feedback + AI Explanation */}
        {practice.phase === "revealed" && (
          <div className="animate-slide-up mt-6 space-y-4">
            {/* Result banner */}
            <div className="rounded-2xl glass-effect border overflow-hidden">
              <div className={`flex items-center gap-4 px-4 sm:px-5 py-4 ${
                practice.isCorrect
                  ? "bg-success/10 border-l-4 border-l-success"
                  : "bg-error/10 border-l-4 border-l-error"
              }`}
              style={{ borderLeftWidth: 4, marginLeft: -1 }}>
                <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                  practice.isCorrect
                    ? "bg-success/20 text-success"
                    : "bg-error/20 text-error"
                }`}>
                  {practice.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5" strokeWidth={2.5} />
                  ) : (
                    <XCircle className="h-5 w-5" strokeWidth={2.5} />
                  )}
                </div>
                <div>
                  <p className={`text-body font-semibold ${
                    practice.isCorrect ? "text-success" : "text-error"
                  }`}>
                    {practice.isCorrect ? "Correct!" : "Incorrect"}
                  </p>
                  <p className="text-body-sm text-text-secondary mt-0.5">
                    {practice.isCorrect
                      ? "Great job! You&apos;ve got this concept down."
                      : "No worries — review the explanation to understand why."}
                  </p>
                </div>
              </div>
            </div>

            {/* Explain with AI button */}
            {practice.explanation && !practice.showExplanation && !practice.explanationLoading && (
              <button
                onClick={practice.showExplanationWithDelay}
                className="group flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl glass-effect border border-accent/20 hover:border-accent/40 text-body-sm font-medium text-accent transition-all duration-200 cursor-pointer hover:shadow-sm"
              >
                <Sparkles className="h-4 w-4 group-hover:scale-110 transition-transform" />
                Explain with AI
              </button>
            )}

            {/* Loading state */}
            {practice.explanationLoading && (
              <div className="flex items-center gap-3 px-4 py-4 rounded-xl glass-effect border border-border-default/20">
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
                <span className="text-body-sm text-text-secondary">Generating explanation...</span>
              </div>
            )}

            {/* AI Explanation panel */}
            {practice.showExplanation && practice.explanation && (
              <div className="animate-slide-up rounded-2xl glass-effect border border-accent/20 overflow-hidden">
                <div className="flex items-center gap-2 px-4 sm:px-5 py-3 border-b border-border-default/20">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span className="text-caption font-semibold text-accent tracking-wide uppercase">AI Explanation</span>
                </div>
                <div className="px-4 sm:px-5 py-4 text-body text-text-primary leading-relaxed">
                  <MathText text={practice.explanation} />
                </div>
              </div>
            )}
          </div>
        )}

        {practice.error && (
          <div className="mt-4 p-3 rounded-xl bg-error/10 border border-error/20 text-error text-body-sm font-medium">
            {practice.error}
          </div>
        )}

        {/* Bottom navigation bar */}
        <div className="flex items-center justify-between pt-5 sm:pt-6 mt-6 border-t border-border-default/30">
          <Button
            variant="ghost"
            size="sm"
            onClick={practice.previousQuestion}
            disabled={practice.currentIndex === 0}
          >
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Prev</span>
          </Button>

          <div className="flex items-center gap-1 sm:gap-2">
            <BookmarkButton questionId={q.id} size="sm" showLabel />
            <Button variant="ghost" size="sm" className="text-text-tertiary" onClick={() => setShowReportModal(true)}>
              <AlertTriangle className="h-4 w-4" /> <span className="hidden sm:inline">Report</span>
            </Button>
          </div>

          {practice.phase === "answering" ? (
            <Button variant="ghost" size="sm" onClick={practice.skip} className="text-text-tertiary">
              <span className="hidden sm:inline">Skip</span> <SkipForward className="h-4 w-4" />
            </Button>
          ) : (
            <Button size="sm" onClick={practice.nextQuestion}>
              <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
        </>
        ) : null}
      </div>

      {showReportModal && q && (
        <QuestionReportModal
          questionId={q.id}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </div>
  );
}

// ── REVIEW SCREEN ──

import type { QuestionResult } from "@/hooks/usePracticeMode";

function ReviewScreen({
  questions,
  totalQuestions,
  results,
  reviewExplanations,
  stats,
  totalTimeMs,
  chapterDisplayName,
  chapterListUrl,
}: {
  questions: QuestionWithOptions[];
  totalQuestions: number;
  results: Map<number, QuestionResult>;
  reviewExplanations: Map<number, string | null>;
  stats: { correct: number; incorrect: number; skipped: number };
  totalTimeMs: number;
  chapterDisplayName: string;
  chapterListUrl: string;
}) {
  const router = useRouter();

  const attempted = stats.correct + stats.incorrect;
  const total = totalQuestions;
  const skipped = total - attempted;
  const accuracy = attempted > 0 ? Math.round((stats.correct / attempted) * 100) : 0;
  const avgTimeMs = attempted > 0 ? Math.round(totalTimeMs / attempted) : 0;

  // Stable explanations
  const explanations = useMemo(() => {
    const map = new Map<number, string | null>();
    for (let i = 0; i < questions.length; i++) {
      if (reviewExplanations.has(i)) {
        map.set(i, reviewExplanations.get(i)!);
      } else {
        const q = questions[i];
        map.set(i, pickExplanation(q.explanation1, q.explanation2));
      }
    }
    return map;
  }, [questions, reviewExplanations]);

  return (
    <div className="min-h-screen bg-surface-primary animate-fade-in">
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Top actions */}
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="h-4 w-4" /> <span className="hidden sm:inline">Start New Session</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(chapterListUrl)}
          >
            Back to Chapters
          </Button>
        </div>

        {/* Performance Summary */}
        <div>
          <h2 className="text-lg sm:text-h2 font-semibold text-text-primary mb-4">Performance Summary</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Overall Score", value: `${accuracy}%`, sub: `${stats.correct} of ${attempted} correct` },
              { label: "Questions Done", value: `${attempted}/${total}`, sub: `${skipped} skipped` },
              { label: "Avg. Time", value: formatDuration(avgTimeMs), sub: "per question" },
              { label: "Total Time", value: formatDuration(totalTimeMs), sub: "session duration" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl glass-effect border border-border-default/20 px-4 py-4 text-center"
              >
                <p className="text-overline text-text-tertiary">{stat.label}</p>
                <p className="mt-1.5 text-xl sm:text-2xl font-bold text-text-primary">{stat.value}</p>
                <p className="text-caption text-text-secondary mt-0.5">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Question Review */}
        <div>
          <h2 className="text-lg sm:text-h2 font-semibold text-text-primary mb-4">Question Review</h2>
          {questions.length < totalQuestions && (
            <p className="text-body-sm text-text-secondary text-center mb-4">
              Showing {questions.length} of {totalQuestions} questions (session ended early)
            </p>
          )}
          <div className="space-y-4">
            {questions.map((q, i) => (
              <QuestionReviewCard
                key={q.id}
                index={i}
                questionText={q.questionText}
                options={q.options.map((o) => ({ key: o.key, text: o.text, isCorrect: !!o.isCorrect }))}
                selectedOption={results.get(i)?.selectedOption}
                explanation={explanations.get(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
