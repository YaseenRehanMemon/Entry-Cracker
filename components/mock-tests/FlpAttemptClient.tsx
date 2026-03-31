"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Flag,
  Loader2,
  Send,
  X,
  XCircle,
} from "lucide-react";
import useFlpTestMode from "@/hooks/useFlpTestMode";
import useTimer from "@/hooks/useTimer";
import MCQOption from "@/components/ui/MCQOption";
import MathText from "@/components/ui/MathText";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import QuestionPalette from "@/components/ui/QuestionPalette";

interface FlpAttemptClientProps {
  bookId: string;
  sessionId: string;
}

export default function FlpAttemptClient({
  bookId,
  sessionId,
}: FlpAttemptClientProps) {
  const router = useRouter();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [showTimesUp, setShowTimesUp] = useState(false);

  const test = useFlpTestMode();
  const {
    loadSession,
    submitTest,
    selectAnswer,
    toggleFlag,
    next,
    prev,
    goTo,
    currentQuestion,
    status,
    results,
    error,
    questions,
    answers,
    flagged,
    currentIndex,
    timeLimitMs,
    startedAt,
  } = test;

  const remainingMs = useMemo(() => {
    if (!startedAt || !timeLimitMs) return timeLimitMs;
    const elapsedMs = Date.now() - new Date(startedAt).getTime();
    return Math.max(timeLimitMs - elapsedMs, 0);
  }, [startedAt, timeLimitMs]);

  const timer = useTimer({
    mode: "countdown",
    initialMs: remainingMs,
    warningThresholds: [300_000, 60_000, 30_000],
    onWarning: (timeMs) => {
      if (timeMs <= 30_000) {
        setWarningMessage("30 seconds remaining!");
      } else if (timeMs <= 60_000) {
        setWarningMessage("1 minute remaining!");
      } else if (timeMs <= 300_000) {
        setWarningMessage("5 minutes remaining!");
      }
      setTimeout(() => setWarningMessage(null), 4000);
    },
    onComplete: () => {
      setShowTimesUp(true);
    },
  });

  useEffect(() => {
    loadSession(sessionId).then((result) => {
      if (result.completed) {
        router.replace(`/mock-tests/${bookId}/results/${sessionId}`);
      }
    });
  }, [bookId, loadSession, router, sessionId]);

  useEffect(() => {
    if (status === "active" && !timer.isRunning) {
      timer.reset(remainingMs);
      timer.start();
    }
  }, [remainingMs, status, timer]);

  useEffect(() => {
    if (!showTimesUp) return;
    const timeout = setTimeout(() => {
      setShowTimesUp(false);
      submitTest();
    }, 3000);
    return () => clearTimeout(timeout);
  }, [showTimesUp, submitTest]);

  useEffect(() => {
    if (status === "completed" && results) {
      router.replace(`/mock-tests/${bookId}/results/${sessionId}`);
    }
  }, [bookId, results, router, sessionId, status]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (status !== "active" || !currentQuestion) return;
      const keys = ["a", "b", "c", "d"];
      const index = keys.indexOf(event.key.toLowerCase());
      if (index !== -1 && currentQuestion.options[index]) {
        selectAnswer(currentQuestion.id, currentQuestion.options[index].key);
      }
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentQuestion, next, prev, selectAnswer, status]);

  const activeSectionName = currentQuestion?.sectionName ?? "General";
  const sectionGroups = useMemo(() => {
    const groups = new Map<
      string,
      { total: number; answered: number; start: number }
    >();
    questions.forEach((question, index) => {
      const sectionName = question.sectionName ?? "General";
      const current = groups.get(sectionName) ?? {
        total: 0,
        answered: 0,
        start: index,
      };
      current.total += 1;
      if (answers.has(question.id)) current.answered += 1;
      groups.set(sectionName, current);
    });
    return Array.from(groups.entries()).map(([sectionName, value]) => ({
      sectionName,
      ...value,
      active: activeSectionName === sectionName,
    }));
  }, [activeSectionName, answers, questions]);

  if (status === "loading" || status === "idle") {
    return (
      <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  if (error && status !== "active") {
    return (
      <div className="fixed inset-0 z-50 bg-surface-primary overflow-y-auto">
        <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
          <div className="w-14 h-14 rounded-md bg-error-bg flex items-center justify-center mb-4">
            <XCircle className="h-7 w-7 text-error" />
          </div>
          <h2 className="text-h2 text-text-primary mb-1">{error}</h2>
          <Button
            onClick={() => router.push(`/mock-tests/${bookId}`)}
            variant="secondary"
            className="mt-4"
          >
            Back to FLP
          </Button>
        </div>
      </div>
    );
  }

  const q = currentQuestion;
  if (!q) return null;

  const unansweredCount = questions.length - answers.size;
  const flaggedCount = flagged.size;
  const selectedOption = answers.get(q.id);
  const isFlagged = flagged.has(q.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[radial-gradient(circle_at_top,#23386a_0%,#182648_42%,#101a31_100%)] text-white">
      {warningMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[70] bg-warning text-white px-4 py-2 rounded-lg shadow-lg text-body-sm font-medium">
          {warningMessage}
        </div>
      )}

      {showTimesUp && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70">
          <div className="text-center space-y-3">
            <div className="text-display text-white">Time&apos;s Up!</div>
            <p className="text-body text-white/70">Submitting your paper...</p>
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
          </div>
        </div>
      )}

      <div className="sticky top-0 z-10 border-b border-white/10 bg-[#111c35]/90 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-5 lg:px-8 py-4">
          <div className="rounded-2xl border border-white/10 bg-[#162340] px-4 py-4 shadow-[0_14px_40px_rgba(0,0,0,0.22)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="bg-[#3457d6] text-white">
                  {answers.size}/{questions.length} Answered
                </Badge>
                <Badge className="bg-[#202f59] text-white/90">
                  {q.sectionName ?? "General"}
                </Badge>
                {flaggedCount > 0 && (
                  <Badge className="bg-[#7d4b1f] text-white">
                    {flaggedCount} Flagged
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[#8a4a1e] px-4 py-1.5 text-sm font-semibold text-white">
                  Time Left: {Math.max(0, Math.floor(timer.timeMs / 3600000))}
                  hr {String(Math.floor((timer.timeMs % 3600000) / 60000)).padStart(2, "0")}
                  min {String(Math.floor((timer.timeMs % 60000) / 1000)).padStart(2, "0")}
                  sec
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  className="border-white/10 bg-[#1f315d] text-white hover:bg-[#294173]"
                  onClick={() => setShowPalette((prev) => !prev)}
                >
                  Palette
                </Button>
                <Button
                  size="sm"
                  className="bg-[#3a67f7] text-white hover:bg-[#2957eb]"
                  onClick={() => setShowSubmitModal(true)}
                >
                  Submit
                </Button>
              </div>
            </div>
            <div className="mt-3">
              <ProgressBar
                value={answers.size}
                max={questions.length}
                className="h-1.5 [&>div:first-child]:bg-white/10 [&>div:last-child]:bg-[#4f79ff]"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-5 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="text-white/75 hover:bg-white/5 hover:text-white"
              onClick={() => router.push(`/mock-tests/${bookId}`)}
            >
              <ArrowLeft className="h-4 w-4" />
              Exit
            </Button>
            <div className="flex items-center gap-2">
              <Badge className="border border-white/10 bg-[#1a2a50] text-white/90">
                {answers.size} answered
              </Badge>
              <Badge className="border border-white/10 bg-[#1a2a50] text-white/90">
                {unansweredCount} left
              </Badge>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-[#162340] p-5 shadow-[0_16px_44px_rgba(0,0,0,0.22)]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[1.7rem] font-black tracking-[-0.03em] text-white">
                  Question {currentIndex + 1}
                </p>
              </div>
              <button
                onClick={() => toggleFlag(q.id)}
                className={`${isFlagged ? "text-[#ffbf47]" : "text-white/55 hover:text-[#ffbf47]"} transition-colors`}
              >
                <Bookmark className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 text-body-lg text-white leading-relaxed">
              <MathText text={q.questionText} />
            </div>

            <div className="mt-6 space-y-3">
              {q.options.map((option) => (
                <MCQOption
                  key={option.id}
                  optionKey={option.key}
                  text={option.text}
                  state={selectedOption === option.key ? "selected" : "default"}
                  onClick={() => selectAnswer(q.id, option.key)}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button
              variant="secondary"
              className="border-white/15 bg-[#1f315d] text-white hover:bg-[#294173]"
              onClick={() => prev()}
              disabled={currentIndex === 0}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            <Button
              variant={isFlagged ? "danger" : "secondary"}
              className={
                isFlagged ? "" : "border-white/15 bg-[#1f315d] text-white hover:bg-[#294173]"
              }
              onClick={() => toggleFlag(q.id)}
            >
              <Flag className="h-4 w-4" />
              {isFlagged ? "Unflag" : "Flag"}
            </Button>

            <Button
              className="bg-[#3a67f7] text-white hover:bg-[#2957eb]"
              onClick={() => next()}
              disabled={currentIndex === questions.length - 1}
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className={`${showPalette ? "block" : "hidden"} lg:block`}>
          <div className="sticky top-28 rounded-[24px] border border-white/10 bg-[#162340] p-4 shadow-[0_16px_44px_rgba(0,0,0,0.22)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-body font-semibold text-white">Question Navigation</h2>
              <button
                className="lg:hidden text-white/60 hover:text-white"
                onClick={() => setShowPalette(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 mb-4">
              {sectionGroups.map((section) => (
                <button
                  key={section.sectionName}
                  onClick={() => goTo(section.start)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                    section.active
                      ? "bg-[#3a67f7] text-white"
                      : "bg-[#1b2a50] text-white/80 hover:bg-[#233561]"
                  }`}
                >
                  <span>{section.sectionName}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      section.active ? "bg-white/20 text-white" : "bg-white/10 text-white/80"
                    }`}
                  >
                    {section.answered}/{section.total}
                  </span>
                </button>
              ))}
            </div>

            <QuestionPalette
              total={questions.length}
              currentIndex={currentIndex}
              answered={answers}
              flagged={flagged}
              questionIds={questions.map((question) => question.id)}
              onJump={(index) => {
                goTo(index);
                setShowPalette(false);
              }}
              className="[&>button]:min-w-[44px] [&>button]:min-h-[44px] [&>button]:rounded-[10px] [&>button]:border [&>button]:border-[#3259dd] [&>button]:bg-transparent [&>button]:text-[#4f79ff] [&>button]:hover:bg-[#1e3360]"
            />

            <div className="mt-4 border-t border-white/10 pt-4 text-xs text-white/60">
              Answered questions turn solid. Flagged questions keep their marker for review before submit.
            </div>
          </div>
        </div>
      </div>

      {showSubmitModal && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#162340] p-6 text-white">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[#4f79ff] mt-0.5" />
              <div>
                <h2 className="text-h3 text-white">Submit full paper?</h2>
                <p className="mt-2 text-body text-white/70">
                  You have answered {answers.size} of {questions.length} questions.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="secondary"
                className="border-white/10 bg-[#1f315d] text-white hover:bg-[#294173]"
                onClick={() => setShowSubmitModal(false)}
              >
                Continue Attempt
              </Button>
              <Button
                className="bg-[#3a67f7] text-white hover:bg-[#2957eb]"
                loading={status === "submitting"}
                onClick={() => {
                  setShowSubmitModal(false);
                  submitTest();
                }}
              >
                <Send className="h-4 w-4" />
                Submit
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
