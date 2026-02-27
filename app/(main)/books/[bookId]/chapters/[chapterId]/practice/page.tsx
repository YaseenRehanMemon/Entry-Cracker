"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import usePracticeMode from "@/hooks/usePracticeMode";
import useTimer from "@/hooks/useTimer";
import MCQOption from "@/components/ui/MCQOption";
import MathText from "@/components/ui/MathText";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import Timer from "@/components/ui/Timer";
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
} from "lucide-react";
import type { QuestionWithOptions } from "@/types";

export default function PracticePage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.bookId as string;
  const chapterId = params.chapterId as string;

  const [questions, setQuestions] = useState<QuestionWithOptions[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [chapterName, setChapterName] = useState("");

  const timer = useTimer({ mode: "stopwatch" });

  useEffect(() => {
    async function load() {
      try {
        const [qRes, cRes] = await Promise.all([
          fetch(`/api/chapters/${chapterId}/questions?mode=practice`),
          fetch(`/api/chapters/${chapterId}`),
        ]);

        if (!qRes.ok || !cRes.ok) throw new Error("Failed to load");

        const qData = await qRes.json();
        const cData = await cRes.json();

        setQuestions(qData.questions);
        setChapterName(cData.chapter.name);
        timer.start();
      } catch {
        setFetchError("Failed to load questions.");
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId]);

  const practice = usePracticeMode(questions);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (practice.phase === "answering" && !practice.isSubmitting) {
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
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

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

  // Practice Complete
  if (practice.isComplete) {
    const total = practice.stats.correct + practice.stats.incorrect + practice.stats.skipped;
    const accuracy =
      total > 0
        ? Math.round(
            (practice.stats.correct / (practice.stats.correct + practice.stats.incorrect || 1)) *
              100
          )
        : 0;

    return (
      <div className="dark fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
        <div className="max-w-sm mx-auto py-8 space-y-6 text-center animate-scale-in min-h-screen flex flex-col items-center justify-center">
          <CheckCircle2 className="h-12 w-12 text-success mx-auto" />
          <h1 className="text-h2 text-text-primary">Practice Complete</h1>

          <div className="flex justify-center gap-6">
            <div>
              <p className="text-h2 font-bold text-success">{practice.stats.correct}</p>
              <p className="text-caption text-text-tertiary">Correct</p>
            </div>
            <div>
              <p className="text-h2 font-bold text-error">{practice.stats.incorrect}</p>
              <p className="text-caption text-text-tertiary">Wrong</p>
            </div>
            <div>
              <p className="text-h2 font-bold text-text-primary">{accuracy}%</p>
              <p className="text-caption text-text-tertiary">Accuracy</p>
            </div>
          </div>

          <div className="flex gap-3 justify-center pt-2">
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Practice Again
            </Button>
            <Button onClick={() => router.push(`/books/${bookId}/chapters/${chapterId}`)}>
              Back to Chapter
            </Button>
          </div>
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
    if (practice.isSubmitting && optKey === practice.selectedOption) return "selected" as const;
    return "default" as const;
  };

  // Pick a random explanation from the two available
  const explanation = practice.explanation1 && practice.explanation2
    ? Math.random() < 0.5 ? practice.explanation1 : practice.explanation2
    : practice.explanation1 || practice.explanation2;

  return (
    <div className="dark fixed inset-0 z-50 bg-surface-primary overflow-y-auto animate-exam-enter">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-surface-primary/95 backdrop-blur-sm border-b border-border-default">
        <div className="max-w-[680px] mx-auto px-5 lg:px-8 flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(`/books/${bookId}/chapters/${chapterId}`)}
              className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">
                {chapterName ? chapterName.split(" - ")[0] : "Back"}
              </span>
            </button>
            <span className="text-body font-semibold text-text-primary">
              {practice.currentIndex + 1}/{practice.totalQuestions}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Timer timeMs={timer.timeMs} />
            <button
              onClick={() => router.push(`/books/${bookId}/chapters/${chapterId}`)}
              className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
              title="Exit Practice"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        {/* Progress bar under header */}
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
                disabled={practice.phase === "revealed" || practice.isSubmitting}
              />
            ))}
          </div>

          {/* Submitting indicator */}
          {practice.isSubmitting && (
            <div className="flex items-center justify-center gap-2 mt-4 text-text-secondary">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-body-sm">Checking...</span>
            </div>
          )}
        </div>

        {/* Result + Explain with AI */}
        {practice.phase === "revealed" && (
          <div className="animate-slide-down mt-6 space-y-4">
            {/* Result indicator */}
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

            {/* Explain with AI button */}
            {explanation && !practice.showExplanation && !practice.explanationLoading && (
              <button
                onClick={practice.showExplanationWithDelay}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border-default bg-surface-secondary hover:bg-surface-hover text-body-sm font-medium text-text-primary transition-colors duration-150 cursor-pointer w-full"
              >
                <Sparkles className="h-4 w-4 text-accent" />
                Explain with AI
              </button>
            )}

            {/* Loading spinner */}
            {practice.explanationLoading && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-surface-secondary border border-border-default">
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
                <span className="text-body-sm text-text-secondary">Generating explanation...</span>
              </div>
            )}

            {/* Explanation content */}
            {practice.showExplanation && explanation && (
              <div className="p-4 rounded-lg bg-surface-secondary border border-accent/20 animate-slide-down">
                <div className="flex items-center gap-2 mb-2.5">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span className="text-caption font-semibold text-accent">AI Explanation</span>
                </div>
                <div className="text-body text-text-primary leading-relaxed">
                  <MathText text={explanation} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error */}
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
