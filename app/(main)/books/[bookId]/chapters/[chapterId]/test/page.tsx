"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import useTestMode from "@/hooks/useTestMode";
import useTimer from "@/hooks/useTimer";
import MCQOption from "@/components/ui/MCQOption";
import MathText from "@/components/ui/MathText";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Timer from "@/components/ui/Timer";
import QuestionPalette from "@/components/ui/QuestionPalette";
import Card from "@/components/ui/Card";
import { ArrowLeft, ArrowRight, Flag, Loader2, XCircle, CheckCircle2 } from "lucide-react";
import { QUESTIONS_PER_TEST, TEST_TIME_LIMIT_MS } from "@/lib/constants";

export default function TestPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.bookId as string;
  const chapterId = params.chapterId as string;

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showPalette, setShowPalette] = useState(false);

  const test = useTestMode();

  const timer = useTimer({
    mode: "countdown",
    initialMs: test.timeLimitMs || TEST_TIME_LIMIT_MS,
    onComplete: () => test.submitTest(),
  });

  // Start test
  useEffect(() => {
    test.startTest(chapterId, QUESTIONS_PER_TEST, TEST_TIME_LIMIT_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId]);

  // Start timer when test becomes active
  useEffect(() => {
    if (test.status === "active" && !timer.isRunning) {
      timer.reset(test.timeLimitMs || TEST_TIME_LIMIT_MS);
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

  // Loading
  if (test.status === "loading" || test.status === "idle") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  // Error
  if (test.error && test.status !== "active") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <XCircle className="h-12 w-12 text-error mb-3" />
        <h2 className="text-h3 text-text-primary mb-1">{test.error}</h2>
        <Button onClick={() => window.location.reload()} variant="secondary" className="mt-3">
          Retry
        </Button>
      </div>
    );
  }

  // Completed
  if (test.status === "completed" && test.results) {
    const { score, correct, total, answered } = test.results;

    return (
      <div className="max-w-lg mx-auto py-10 space-y-6 text-center animate-fade-in">
        <div className={`text-display ${score >= 70 ? "text-success" : score >= 50 ? "text-warning" : "text-error"}`}>
          {score}%
        </div>
        <h1 className="text-h1 text-text-primary">Test Complete</h1>

        <div className="grid grid-cols-3 gap-3">
          <Card compact>
            <p className="text-h2 text-success">{correct}</p>
            <p className="text-caption text-text-tertiary">Correct</p>
          </Card>
          <Card compact>
            <p className="text-h2 text-error">{total - correct}</p>
            <p className="text-caption text-text-tertiary">Wrong</p>
          </Card>
          <Card compact>
            <p className="text-h2 text-text-primary">{answered}/{total}</p>
            <p className="text-caption text-text-tertiary">Answered</p>
          </Card>
        </div>

        <div className="flex gap-3 justify-center pt-2">
          {test.sessionId && (
            <Button onClick={() => router.push(`/test/results/${test.sessionId}`)}>
              Review Answers
            </Button>
          )}
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Retake Test
          </Button>
          <Button
            variant="ghost"
            onClick={() => router.push(`/books/${bookId}/chapters/${chapterId}`)}
          >
            Back
          </Button>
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
    <div className="max-w-[960px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-body-sm text-text-secondary font-medium">
          Test &middot; Q{test.currentIndex + 1}/{test.questions.length}
        </span>
        <Timer timeMs={timer.timeMs} mode="countdown" />
        <Button
          size="sm"
          onClick={() => setShowSubmitModal(true)}
        >
          Submit
        </Button>
      </div>

      <div className="lg:flex lg:gap-6">
        {/* Main */}
        <div className="flex-1 min-w-0">
          <div className="animate-fade-in" key={test.currentIndex}>
            {/* Question */}
            <div className="flex items-center gap-2 mb-3">
              <Badge
                variant={
                  q.difficulty === "EASY" ? "success" : q.difficulty === "HARD" ? "error" : "warning"
                }
              >
                {q.difficulty}
              </Badge>
            </div>

            <div className="text-body-lg text-text-primary mb-5 leading-relaxed">
              <MathText text={q.questionText} />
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

            {/* Flag */}
            <button
              onClick={() => test.toggleFlag(q.id)}
              className={`mt-4 inline-flex items-center gap-1.5 text-body-sm cursor-pointer transition-colors ${
                isFlagged ? "text-warning" : "text-text-tertiary hover:text-warning"
              }`}
            >
              <Flag className="h-4 w-4" fill={isFlagged ? "currentColor" : "none"} />
              {isFlagged ? "Flagged" : "Flag for review"}
            </button>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-border-default">
            <Button variant="ghost" size="sm" onClick={test.prev} disabled={test.currentIndex === 0}>
              <ArrowLeft className="h-4 w-4" /> Prev
            </Button>

            {/* Mobile palette toggle */}
            <button
              onClick={() => setShowPalette(!showPalette)}
              className="lg:hidden text-body-sm text-accent font-medium cursor-pointer"
            >
              Q{test.currentIndex + 1}/{test.questions.length}
            </button>

            <Button variant="ghost" size="sm" onClick={test.next} disabled={test.currentIndex === test.questions.length - 1}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile palette */}
          {showPalette && (
            <div className="lg:hidden mt-4 p-4 bg-surface-secondary border border-border-default rounded-[12px] animate-slide-up">
              <QuestionPalette
                total={test.questions.length}
                currentIndex={test.currentIndex}
                answered={test.answers}
                flagged={test.flagged}
                questionIds={test.questions.map((q) => q.id)}
                onJump={(i) => { test.goTo(i); setShowPalette(false); }}
              />
            </div>
          )}
        </div>

        {/* Desktop palette */}
        <div className="hidden lg:block w-52 shrink-0">
          <div className="sticky top-20 p-4 bg-surface-secondary border border-border-default rounded-[12px]">
            <p className="text-overline text-text-tertiary mb-3">Questions</p>
            <QuestionPalette
              total={test.questions.length}
              currentIndex={test.currentIndex}
              answered={test.answers}
              flagged={test.flagged}
              questionIds={test.questions.map((q) => q.id)}
              onJump={test.goTo}
            />
            <div className="mt-3 pt-3 border-t border-border-default space-y-1">
              <p className="text-caption text-text-tertiary">
                <span className="text-accent font-medium">{test.answers.size}</span> answered
              </p>
              <p className="text-caption text-text-tertiary">
                <span className="text-warning font-medium">{flaggedCount}</span> flagged
              </p>
              <p className="text-caption text-text-tertiary">
                <span className="text-text-secondary font-medium">{unansweredCount}</span> remaining
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-surface-secondary border border-border-default rounded-[14px] p-6 max-w-sm w-full animate-slide-up">
            <h2 className="text-h2 text-text-primary mb-2">Submit Test?</h2>
            <p className="text-body text-text-secondary mb-1">
              {unansweredCount > 0 && (
                <span className="text-warning font-medium">{unansweredCount} unanswered</span>
              )}
              {unansweredCount > 0 && flaggedCount > 0 && " · "}
              {flaggedCount > 0 && (
                <span className="text-warning font-medium">{flaggedCount} flagged</span>
              )}
              {unansweredCount === 0 && flaggedCount === 0 && "All questions answered."}
            </p>
            <p className="text-body-sm text-text-tertiary mb-4">
              You can&apos;t change answers after submission.
            </p>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => { setShowSubmitModal(false); test.submitTest(); }}
                loading={test.status === "submitting"}
              >
                Submit
              </Button>
              <Button variant="ghost" className="flex-1" onClick={() => setShowSubmitModal(false)}>
                Continue
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
