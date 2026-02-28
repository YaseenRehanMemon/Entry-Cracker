"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import usePracticeMode from "@/hooks/usePracticeMode";
import useTimer from "@/hooks/useTimer";
import MCQOption from "@/components/ui/MCQOption";
import MathText from "@/components/ui/MathText";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import Timer from "@/components/ui/Timer";
import ResumePrompt from "@/components/ui/ResumePrompt";
import { loadSession, type PersistedPracticeSession } from "@/lib/practiceSession";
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
} from "lucide-react";
import type { QuestionWithOptions } from "@/types";

export default function PracticePage() {
  const params = useParams();
  const router = useRouter();
  const { data: authSession } = useSession();
  const bookId = params.bookId as string;
  const chapterId = params.chapterId as string;
  const userId = authSession?.user?.id || "";

  const PAGE_SIZE = 20;

  const [questions, setQuestions] = useState<QuestionWithOptions[]>([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [chapterName, setChapterName] = useState("");
  const [bookName, setBookName] = useState("");
  const prefetchedRef = useRef<Set<number>>(new Set());

  // Resume flow state
  const [resumeDecision, setResumeDecision] = useState<"pending" | "prompt" | "resume" | "fresh">("pending");
  const [savedSession, setSavedSession] = useState<PersistedPracticeSession | null>(null);

  const timer = useTimer({
    mode: "stopwatch",
    initialMs: resumeDecision === "resume" && savedSession ? savedSession.elapsedMs : 0,
  });

  const fetchPage = useCallback(async (pageNum: number) => {
    const res = await fetch(
      `/api/chapters/${chapterId}/questions?mode=practice&page=${pageNum}&pageSize=${PAGE_SIZE}`
    );
    if (!res.ok) throw new Error("Failed to load");
    return res.json();
  }, [chapterId]);

  useEffect(() => {
    async function load() {
      try {
        const [qData, cRes] = await Promise.all([
          fetchPage(1),
          fetch(`/api/chapters/${chapterId}`),
        ]);

        if (!cRes.ok) throw new Error("Failed to load");
        const cData = await cRes.json();

        setQuestions(qData.questions);
        setTotalQuestions(qData.pagination.totalQuestions);
        setTotalPages(qData.pagination.totalPages);
        prefetchedRef.current.add(1);
        setChapterName(cData.chapter.name);
        setBookName(cData.chapter.book?.name || "");

        // Check for saved session after data loads
        if (userId) {
          const existing = loadSession(userId, chapterId);
          if (existing && existing.totalQuestions === qData.pagination.totalQuestions) {
            setSavedSession(existing);
            setResumeDecision("prompt");
          } else {
            setResumeDecision("fresh");
          }
        } else {
          setResumeDecision("fresh");
        }
      } catch {
        setFetchError("Failed to load questions.");
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId, userId]);

  // Start timer once decision is made (not during prompt)
  useEffect(() => {
    if (resumeDecision === "fresh" || resumeDecision === "resume") {
      timer.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeDecision]);

  // Reset timer for resume with correct offset
  useEffect(() => {
    if (resumeDecision === "resume" && savedSession) {
      timer.reset(savedSession.elapsedMs);
      timer.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeDecision]);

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

  // Keep elapsed time synced
  useEffect(() => {
    practice.updateElapsedMs(timer.timeMs);
  }, [timer.timeMs, practice.updateElapsedMs]);

  // Prefetch next page based on current question index
  useEffect(() => {
    const currentPage = Math.floor(practice.currentIndex / PAGE_SIZE) + 1;
    const nextPage = currentPage + 1;

    if (nextPage <= totalPages && !prefetchedRef.current.has(nextPage)) {
      prefetchedRef.current.add(nextPage);
      fetchPage(nextPage)
        .then((data) => {
          setQuestions((prev) => [...prev, ...data.questions]);
        })
        .catch(() => {
          prefetchedRef.current.delete(nextPage);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practice.currentIndex, totalPages]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeDecision, totalPages]);

  // Keyboard shortcuts
  useEffect(() => {
    if (practice.inReview) return;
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

  // Body scroll lock (only during active practice, not review)
  useEffect(() => {
    if (practice.inReview) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [practice.inReview]);

  const chapterDisplayName = chapterName ? chapterName.split(" - ")[0] : "Back";
  const chapterUrl = `/books/${bookId}/chapters/${chapterId}`;

  if (loading) {
    return (
      <div className="dark fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="dark fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
          <div className="w-14 h-14 rounded-md bg-error-bg flex items-center justify-center mb-4">
            <XCircle className="h-7 w-7 text-error" />
          </div>
          <h2 className="text-h2 text-text-primary mb-1">{fetchError}</h2>
          <Button onClick={() => window.location.reload()} variant="secondary" className="mt-4">
            <RotateCcw className="h-4 w-4" /> Retry
          </Button>
        </div>
      </div>
    );
  }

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
      <div className="dark fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  // ── REVIEW MODE ──
  if (practice.inReview || practice.isComplete) {
    return (
      <ReviewScreen
        questions={questions}
        totalQuestions={totalQuestions}
        results={practice.results}
        reviewExplanations={practice.reviewExplanations}
        stats={practice.stats}
        totalTimeMs={timer.timeMs}
        chapterDisplayName={chapterDisplayName}
        chapterUrl={chapterUrl}
      />
    );
  }

  // Waiting for next page to load
  if (practice.waitingForNextPage) {
    return (
      <div className="dark fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  const q = practice.currentQuestion;
  if (!q) return null;

  const getOptionState = (optKey: string) => {
    if (practice.phase === "revealed") {
      if (optKey === practice.correctOption) return "correct" as const;
      if (optKey === practice.selectedOption && !practice.isCorrect) return "wrong" as const;
      return "disabled" as const;
    }
    return "default" as const;
  };

  return (
    <div className="dark fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-surface-primary/95 backdrop-blur-sm border-b border-border-default">
        <div className="max-w-[680px] mx-auto px-5 lg:px-8 flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(chapterUrl)}
              className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{chapterDisplayName}</span>
            </button>
            <span className="text-body font-semibold text-text-primary">
              {practice.currentIndex + 1}/{practice.totalQuestions}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Timer timeMs={timer.timeMs} />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                timer.pause();
                practice.saveAndQuit();
              }}
              className="text-text-secondary"
            >
              <Save className="h-4 w-4" /> <span className="hidden sm:inline">Save & Quit</span>
            </Button>
            <button
              onClick={() => router.push(chapterUrl)}
              className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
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
      <div className="max-w-[680px] mx-auto px-5 lg:px-8 py-6">
        <div className="animate-question-enter" key={practice.currentIndex}>
          {/* Tags above question */}
          {q.tags && q.tags.filter((t) => t.tag).length > 0 && (
            <div className="mb-3 flex gap-1.5 flex-wrap">
              {q.tags
                .filter((t) => t.tag)
                .map((t) => (
                  <span
                    key={t.tag.name}
                    className="text-[11px] text-accent bg-accent-subtle px-2 py-0.5 rounded-md font-medium"
                  >
                    {t.tag.name}
                  </span>
                ))}
            </div>
          )}

          {/* Difficulty + exam history */}
          <div className="flex items-center gap-2 mb-4">
            <Badge
              variant={
                q.difficulty === "EASY" ? "success" : q.difficulty === "HARD" ? "error" : "warning"
              }
            >
              {q.difficulty}
            </Badge>
            {q.examHistory && q.examHistory.length > 0 && (
              <span className="text-caption text-text-tertiary">
                {q.examHistory.map((h) => `${h.examName} ${h.year}`).join(", ")}
              </span>
            )}
          </div>

          {/* Question */}
          <div className="bg-surface-secondary border border-border-default rounded-lg p-5 mb-6">
            <div className="text-body-lg text-text-primary leading-relaxed">
              <MathText text={q.questionText} />
            </div>
          </div>

          {/* Options */}
          <div className="space-y-2.5">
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

        {/* Result + Explain with AI */}
        {practice.phase === "revealed" && (
          <div className="animate-slide-down mt-6 space-y-4">
            <div
              className={`flex items-center gap-2.5 px-4 py-3 rounded-lg ${
                practice.isCorrect ? "bg-success-bg" : "bg-error-bg"
              }`}
            >
              {practice.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
              ) : (
                <XCircle className="h-5 w-5 text-error shrink-0" />
              )}
              <span
                className={`text-body font-semibold ${
                  practice.isCorrect ? "text-success" : "text-error"
                }`}
              >
                {practice.isCorrect ? "Correct!" : "Incorrect"}
              </span>
            </div>

            {practice.explanation && !practice.showExplanation && !practice.explanationLoading && (
              <button
                onClick={practice.showExplanationWithDelay}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border-default bg-surface-secondary hover:bg-surface-hover text-body-sm font-medium text-text-primary transition-colors duration-150 cursor-pointer w-full"
              >
                <Sparkles className="h-4 w-4 text-accent" />
                Explain with AI
              </button>
            )}

            {practice.explanationLoading && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-surface-secondary border border-border-default">
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
                <span className="text-body-sm text-text-secondary">Generating explanation...</span>
              </div>
            )}

            {practice.showExplanation && practice.explanation && (
              <div className="p-4 rounded-lg bg-surface-secondary border border-accent/20 animate-slide-down">
                <div className="flex items-center gap-2 mb-2.5">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span className="text-caption font-semibold text-accent">AI Explanation</span>
                </div>
                <div className="text-body text-text-primary leading-relaxed">
                  <MathText text={practice.explanation} />
                </div>
              </div>
            )}
          </div>
        )}

        {practice.error && (
          <div className="mt-4 p-3 rounded-md bg-error-bg text-error text-body-sm font-medium">
            {practice.error}
          </div>
        )}

        {/* Bottom actions bar */}
        <div className="flex items-center justify-between pt-6 mt-6 border-t border-border-default">
          <Button
            variant="ghost"
            size="sm"
            onClick={practice.previousQuestion}
            disabled={practice.currentIndex === 0}
          >
            <ArrowLeft className="h-4 w-4" /> Prev
          </Button>

          <Button variant="ghost" size="sm" className="text-text-tertiary">
            <AlertTriangle className="h-4 w-4" /> Report
          </Button>

          {practice.phase === "answering" ? (
            <Button variant="ghost" size="sm" onClick={practice.skip}>
              Skip <SkipForward className="h-4 w-4" />
            </Button>
          ) : (
            <Button size="sm" onClick={practice.nextQuestion}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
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
  chapterUrl,
}: {
  questions: QuestionWithOptions[];
  totalQuestions: number;
  results: Map<number, QuestionResult>;
  reviewExplanations: Map<number, string | null>;
  stats: { correct: number; incorrect: number; skipped: number };
  totalTimeMs: number;
  chapterDisplayName: string;
  chapterUrl: string;
}) {
  const router = useRouter();

  const attempted = stats.correct + stats.incorrect;
  const total = totalQuestions;
  const skipped = total - attempted;
  const accuracy = attempted > 0 ? Math.round((stats.correct / attempted) * 100) : 0;
  const avgTimeMs = attempted > 0 ? Math.round(totalTimeMs / attempted) : 0;

  // Stable explanations: for attempted questions use their stored explanation,
  // for unattempted use pre-picked ones from reviewExplanations
  const explanations = useMemo(() => {
    const map = new Map<number, string | null>();
    for (let i = 0; i < questions.length; i++) {
      if (reviewExplanations.has(i)) {
        map.set(i, reviewExplanations.get(i)!);
      } else {
        // Fallback: pick one now
        const q = questions[i];
        const e1 = q.explanation1;
        const e2 = q.explanation2;
        map.set(i, e1 && e2 ? (Math.random() < 0.5 ? e1 : e2) : (e1 || e2 || null));
      }
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions.length]);

  function formatTime(ms: number) {
    const s = Math.round(ms / 1000);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}m ${rem}s`;
  }

  return (
    <div className="dark min-h-screen bg-surface-primary animate-fade-in">
      <div className="max-w-[760px] mx-auto px-5 lg:px-8 py-8 space-y-8">
        {/* Top actions */}
        <div className="flex items-center justify-between">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="h-4 w-4" /> Start New Session
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(chapterUrl)}
          >
            Back to {chapterDisplayName}
          </Button>
        </div>

        {/* Performance Analysis */}
        <div>
          <h2 className="text-h2 text-text-primary mb-4">Performance Analysis</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">Overall Score</p>
              <p className="text-h1 text-text-primary mt-1">{accuracy}%</p>
              <p className="text-caption text-text-secondary mt-0.5">
                {stats.correct} out of {attempted} correct
              </p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">Questions Status</p>
              <p className="text-h1 text-text-primary mt-1">
                {attempted}/{total}
              </p>
              <p className="text-caption text-text-secondary mt-0.5">
                {skipped} skipped
              </p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">Average Time</p>
              <p className="text-h1 text-text-primary mt-1">{formatTime(avgTimeMs)}</p>
              <p className="text-caption text-text-secondary mt-0.5">per attempted question</p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">Total Time</p>
              <p className="text-h1 text-text-primary mt-1">{formatTime(totalTimeMs)}</p>
              <p className="text-caption text-text-secondary mt-0.5">completion time</p>
            </div>
          </div>
        </div>

        {/* Question Review */}
        <div>
          <h2 className="text-h2 text-text-primary mb-4">Question Review</h2>
          <div className="space-y-4">
            {questions.map((q, i) => {
              const result = results.get(i);
              const correctOpt = q.options.find((o) => o.isCorrect);
              const explanation = explanations.get(i);

              let status: "correct" | "incorrect" | "unattempted";
              if (!result) {
                status = "unattempted";
              } else {
                status = result.isCorrect ? "correct" : "incorrect";
              }

              return (
                <div
                  key={q.id}
                  className="bg-surface-secondary border border-border-default rounded-lg p-5"
                >
                  {/* Header: Question N + status badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-body font-semibold text-text-primary">
                      Question {i + 1}
                    </span>
                    <Badge
                      variant={
                        status === "correct"
                          ? "success"
                          : status === "incorrect"
                            ? "error"
                            : "warning"
                      }
                    >
                      {status === "correct"
                        ? "Correct"
                        : status === "incorrect"
                          ? "Incorrect"
                          : "Unattempted"}
                    </Badge>
                  </div>

                  {/* Question text */}
                  <div className="text-body text-text-primary leading-relaxed mb-4">
                    <MathText text={q.questionText} />
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    {q.options.map((opt) => {
                      const isCorrectOpt = opt.key === correctOpt?.key;
                      const isUserSelection = result?.selectedOption === opt.key;
                      const isWrongSelection = isUserSelection && !result?.isCorrect;

                      let bgClass = "bg-surface-tertiary border-border-default";
                      if (isCorrectOpt) {
                        bgClass = "bg-success/15 border-success";
                      } else if (isWrongSelection) {
                        bgClass = "bg-error/15 border-error";
                      }

                      return (
                        <div
                          key={opt.key}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${bgClass}`}
                        >
                          <span
                            className={`shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-caption font-semibold ${
                              isCorrectOpt
                                ? "bg-success/20 text-success"
                                : isWrongSelection
                                  ? "bg-error/20 text-error"
                                  : "bg-surface-hover text-text-secondary"
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span className="text-body text-text-primary flex-1">
                            <MathText text={opt.text} />
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {explanation && (
                    <div className="mt-4 pt-4 border-t border-border-default">
                      <p className="text-caption font-semibold text-text-secondary mb-2">
                        Explanation:
                      </p>
                      <div className="text-body text-text-primary leading-relaxed">
                        <MathText text={explanation} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
