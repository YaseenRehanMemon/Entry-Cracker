"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import useTestMode from "@/hooks/useTestMode";
import useTimer from "@/hooks/useTimer";
import MCQOption from "@/components/ui/MCQOption";
import MathText from "@/components/ui/MathText";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Timer from "@/components/ui/Timer";
import ProgressBar from "@/components/ui/ProgressBar";
import QuestionPalette from "@/components/ui/QuestionPalette";
import BookmarkButton from "@/components/ui/BookmarkButton";
import { ArrowLeft, ArrowRight, Flag, Loader2, XCircle, CheckCircle2, Pause, Play, Send, X } from "lucide-react";
import { QUESTIONS_PER_TEST, TEST_TIME_LIMIT_MS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types";

export default function TestPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookId = params.bookId as string;
  const chapterId = params.chapterId as string;

  // Read config from URL
  const config = useMemo(() => {
    const count = searchParams.get("count");
    const time = searchParams.get("time");
    const difficulty = searchParams.get("difficulty");
    const parsedDifficulty: Difficulty | undefined =
      difficulty === "EASY" || difficulty === "MEDIUM" || difficulty === "HARD"
        ? difficulty
        : undefined;
    return {
      questionCount: count ? parseInt(count) : QUESTIONS_PER_TEST,
      timeLimitMs: time ? parseInt(time) * 60 * 1000 : TEST_TIME_LIMIT_MS,
      difficulty: parsedDifficulty,
    };
  }, [searchParams]);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [showTimesUp, setShowTimesUp] = useState(false);

  const test = useTestMode();

  const timer = useTimer({
    mode: "countdown",
    initialMs: test.timeLimitMs || config.timeLimitMs,
    warningThresholds: [300_000, 60_000, 30_000],
    onWarning: (remainingMs) => {
      if (remainingMs <= 30_000) {
        setWarningMessage("30 seconds remaining!");
      } else if (remainingMs <= 60_000) {
        setWarningMessage("1 minute remaining!");
      } else if (remainingMs <= 300_000) {
        setWarningMessage("5 minutes remaining!");
      }
      setTimeout(() => setWarningMessage(null), 4000);
    },
    onComplete: () => {
      setShowTimesUp(true);
    },
  });

  // Auto-submit after "Time's up" interstitial
  useEffect(() => {
    if (!showTimesUp) return;
    const id = setTimeout(() => {
      setShowTimesUp(false);
      test.submitTest();
    }, 3000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showTimesUp]);

  // Start test
  useEffect(() => {
    test.startTest(chapterId, config.questionCount, config.timeLimitMs, config.difficulty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId, config]);

  // Start timer when test becomes active
  useEffect(() => {
    if (test.status === "active" && !timer.isRunning) {
      timer.reset(test.timeLimitMs || config.timeLimitMs);
      timer.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test.status]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (test.status !== "active" || !test.currentQuestion) return;
      const keys = ["a", "b", "c", "d"];
      const idx = keys.indexOf(e.key.toLowerCase());
      if (idx !== -1 && test.currentQuestion.options[idx]) {
        test.selectAnswer(test.currentQuestion.id, test.currentQuestion.options[idx].key);
      }
      if (e.key === "ArrowRight") test.next();
      if (e.key === "ArrowLeft") test.prev();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [test]);

  // Body scroll lock
  useEffect(() => {
    if (test.status === "completed") {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [test.status]);

  // Loading
  if (test.status === "loading" || test.status === "idle") {
    return (
      <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  // Error
  if (test.error && test.status !== "active") {
    return (
      <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
          <div className="w-14 h-14 rounded-md bg-error-bg flex items-center justify-center mb-4">
            <XCircle className="h-7 w-7 text-error" />
          </div>
          <h2 className="text-h2 text-text-primary mb-1">{test.error}</h2>
          <Button onClick={() => window.location.reload()} variant="secondary" className="mt-4">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  // Completed
  if (test.status === "completed" && test.results) {
    const { score, correct, total, answered } = test.results;
    const wrong = answered - correct;
    const unattempted = total - answered;
    const bookUrl = `/books/${bookId}`;

    return (
      <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="max-w-2xl mx-auto py-12 px-6 flex flex-col items-center justify-center min-h-screen text-center">
          {/* Header Action */}
          <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 mb-12">
            <button
              onClick={() => router.push(bookUrl)}
              className="flex items-center gap-2 text-body-sm font-medium text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Book
            </button>
            <div className="flex gap-2 w-full sm:w-auto">
               <Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => window.location.reload()}>Retake</Button>
               <Button size="sm" className="flex-1 sm:flex-none" onClick={() => router.push("/dashboard")}>Dashboard</Button>
            </div>
          </div>

          {/* Large Score Display */}
          <div className="relative mb-10">
            <div className={`text-7xl sm:text-8xl font-black tabular-nums tracking-tighter ${
              score >= 80 ? "text-success" : score >= 50 ? "text-accent" : "text-error"
            }`}>
              {score}%
            </div>
            <p className="text-h2 font-bold text-text-primary mt-4 tracking-tight">Test Complete</p>
            <p className="text-body-sm text-text-tertiary mt-1 font-medium uppercase tracking-widest">Performance Analysis</p>
          </div>

          {/* Minimalist Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full mb-12">
            {[
              { label: "Correct", value: correct, color: "text-success" },
              { label: "Wrong", value: wrong, color: "text-error" },
              { label: "Skipped", value: unattempted, color: "text-warning" },
              { label: "Attempted", value: `${answered}/${total}`, color: "text-accent" },
            ].map((stat) => (
              <div key={stat.label} className="bg-surface-secondary border border-border-default rounded-2xl p-5 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-wider text-text-tertiary mb-1">{stat.label}</p>
                <p className={cn("text-2xl font-black", stat.color)}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Secondary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-12">
             <div className="bg-surface-tertiary/50 rounded-xl p-4 flex items-center justify-between border border-border-default/50">
                <span className="text-body-sm text-text-secondary">Average Time</span>
                <span className="text-body font-bold text-text-primary">4s / MCQ</span>
             </div>
             <div className="bg-surface-tertiary/50 rounded-xl p-4 flex items-center justify-between border border-border-default/50">
                <span className="text-body-sm text-text-secondary">Total Duration</span>
                <span className="text-body font-bold text-text-primary">40s</span>
             </div>
          </div>

          {/* Main Action */}
          {test.sessionId && (
            <Button 
              className="w-full sm:w-auto px-12 py-6 text-lg font-black uppercase tracking-widest shadow-xl shadow-accent/20" 
              onClick={() => router.push(`/test/results/${test.sessionId}`)}
            >
              Review Detailed Answers
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Active test
  const q = test.currentQuestion;
  if (!q) return null;

  const unansweredCount = test.questions.length - test.answers.size;
  const flaggedCount = test.flagged.size;
  const isFlagged = test.flagged.has(q.id);
  const selectedOption = test.answers.get(q.id);

  return (
    <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
      {/* Timer warning toast */}
      {warningMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[70] bg-warning text-white px-4 py-2 rounded-lg shadow-lg text-body-sm font-medium animate-slide-down">
          {warningMessage}
        </div>
      )}

      {/* Time's up interstitial */}
      {showTimesUp && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70">
          <div className="text-center space-y-3">
            <div className="text-display text-white">Time&apos;s Up!</div>
            <p className="text-body text-white/70">Submitting your test...</p>
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
          </div>
        </div>
      )}

      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-surface-primary/95 backdrop-blur-sm border-b border-border-default">
        <div className="max-w-[1120px] mx-auto px-5 lg:px-8 flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <span className="text-body font-semibold text-text-primary">
              Q {test.currentIndex + 1}/{test.questions.length}
            </span>
            <span className="text-caption text-text-tertiary hidden sm:inline">
              {test.answers.size} answered
            </span>
          </div>

          <Timer timeMs={timer.timeMs} mode="countdown" pill />

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { timer.isRunning ? timer.pause() : timer.start(); }}
            >
              {timer.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button
              size="sm"
              onClick={() => setShowSubmitModal(true)}
            >
              <Send className="h-3.5 w-3.5" /> Submit
            </Button>
          </div>
        </div>
        {/* Progress bar under header */}
        <ProgressBar value={test.answers.size} max={test.questions.length} className="h-0.5" />
      </div>

      {/* Main layout */}
      <div className="max-w-[1120px] mx-auto px-5 lg:px-8 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Question area */}
          <div className="col-span-12 lg:col-span-8">
            <div className="animate-question-enter" key={test.currentIndex}>
              {/* Tags */}
              {q.tags && q.tags.filter((t: { tag: { name: string } }) => t.tag).length > 0 && (
                <div className="mb-3 flex gap-1.5 flex-wrap">
                  {q.tags
                    .filter((t: { tag: { name: string } }) => t.tag)
                    .map((t: { tag: { name: string } }) => (
                      <span
                        key={t.tag.name}
                        className="text-[11px] text-accent bg-accent-subtle px-2 py-0.5 rounded-md font-medium"
                      >
                        {t.tag.name}
                      </span>
                    ))}
                </div>
              )}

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
                    {q.examHistory.map((h: { examName: string; year: number }) => `${h.examName} ${h.year}`).join(", ")}
                  </span>
                )}
              </div>

              <div className="bg-surface-secondary border border-border-default rounded-lg p-5 mb-5">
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
                    state={selectedOption === opt.key ? "selected" : "default"}
                    onClick={() => test.selectAnswer(q.id, opt.key)}
                  />
                ))}
              </div>

              {/* Flag & Bookmark */}
              <div className="flex items-center gap-4 mt-4">
                <button
                  onClick={() => test.toggleFlag(q.id)}
                  className={`inline-flex items-center gap-1.5 text-caption cursor-pointer transition-colors font-medium ${
                    isFlagged ? "text-warning" : "text-text-tertiary hover:text-warning"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" fill={isFlagged ? "currentColor" : "none"} />
                  {isFlagged ? "Flagged for review" : "Flag for review"}
                </button>

                <BookmarkButton questionId={q.id} size="sm" showLabel variant="ghost" />
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border-default">
              <Button variant="ghost" size="sm" onClick={test.prev} disabled={test.currentIndex === 0}>
                <ArrowLeft className="h-4 w-4" /> Prev
              </Button>

              {/* Mobile palette toggle */}
              <button
                onClick={() => setShowPalette(true)}
                className="lg:hidden text-body-sm text-accent font-medium cursor-pointer"
              >
                Q {test.currentIndex + 1}/{test.questions.length}
              </button>

              <Button variant="ghost" size="sm" onClick={test.next} disabled={test.currentIndex === test.questions.length - 1}>
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Desktop palette sidebar */}
          <div className="hidden lg:block col-span-4">
            <div className="sticky top-20">
              <div className="bg-surface-secondary border border-border-default rounded-lg p-4">
                <p className="text-overline text-text-tertiary mb-3">Question Navigator</p>
                <QuestionPalette
                  total={test.questions.length}
                  currentIndex={test.currentIndex}
                  answered={test.answers}
                  flagged={test.flagged}
                  questionIds={test.questions.map((q) => q.id)}
                  onJump={test.goTo}
                />

                {/* Progress */}
                <div className="mt-4 pt-3 border-t border-border-default">
                  <ProgressBar value={test.answers.size} max={test.questions.length} />
                  <div className="flex justify-between mt-1.5">
                    <p className="text-caption text-text-secondary">
                      {test.answers.size} of {test.questions.length} answered
                    </p>
                    {flaggedCount > 0 && (
                      <p className="text-caption text-warning font-medium">
                        {flaggedCount} flagged
                      </p>
                    )}
                  </div>
                </div>

                {/* Legend */}
                <div className="mt-3 pt-3 border-t border-border-default flex gap-4 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-caption text-text-tertiary">
                    <span className="w-2.5 h-2.5 rounded-sm bg-accent-subtle border border-accent/30" />
                    Answered
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-caption text-text-tertiary">
                    <span className="w-2.5 h-2.5 rounded-sm border border-dashed border-warning bg-warning-bg" />
                    Flagged
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-caption text-text-tertiary">
                    <span className="w-2.5 h-2.5 rounded-sm bg-surface-tertiary" />
                    Remaining
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile bottom sheet */}
      {showPalette && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-[55] bg-black/50"
            onClick={() => setShowPalette(false)}
          />
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[56] bg-surface-secondary rounded-t-2xl animate-bottom-sheet-up">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 rounded-full bg-border-strong" />
            </div>
            <div className="px-5 pb-6 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-overline text-text-tertiary">Question Navigator</p>
                <button
                  onClick={() => setShowPalette(false)}
                  className="text-text-tertiary hover:text-text-primary cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <QuestionPalette
                total={test.questions.length}
                currentIndex={test.currentIndex}
                answered={test.answers}
                flagged={test.flagged}
                questionIds={test.questions.map((q) => q.id)}
                onJump={(i) => { test.goTo(i); setShowPalette(false); }}
              />
              <div className="pt-3 border-t border-border-default">
                <ProgressBar value={test.answers.size} max={test.questions.length} />
                <p className="text-caption text-text-secondary mt-1.5">
                  {test.answers.size} of {test.questions.length} answered
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
          <div className="max-w-sm w-full bg-surface-secondary border border-border-default rounded-xl shadow-lg p-6 animate-scale-in">
            <h2 className="text-h2 text-text-primary mb-2">Submit Test?</h2>
            <p className="text-body text-text-secondary mb-1">
              {unansweredCount > 0 && (
                <span className="text-warning font-medium">{unansweredCount} unanswered</span>
              )}
              {unansweredCount > 0 && flaggedCount > 0 && " · "}
              {flaggedCount > 0 && (
                <span className="text-warning font-medium">{flaggedCount} flagged</span>
              )}
              {unansweredCount === 0 && flaggedCount === 0 && (
                <span className="text-success font-medium">All questions answered!</span>
              )}
            </p>
            <p className="text-body-sm text-text-tertiary mb-5">
              You can&apos;t change answers after submission.
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setShowSubmitModal(false)}>
                Continue Test
              </Button>
              <Button
                className="flex-1"
                onClick={() => { setShowSubmitModal(false); test.submitTest(); }}
                loading={test.status === "submitting"}
              >
                Submit
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
