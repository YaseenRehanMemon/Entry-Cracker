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
import Card from "@/components/ui/Card";
import { ArrowLeft, ArrowRight, SkipForward, ChevronDown, ChevronUp, Lightbulb, Loader2, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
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
      if (practice.phase === "answering") {
        const keys = ["a", "b", "c", "d"];
        const idx = keys.indexOf(e.key.toLowerCase());
        if (idx !== -1 && practice.currentQuestion?.options[idx]) {
          practice.selectOption(practice.currentQuestion.options[idx].key);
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
  }, [practice]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <XCircle className="h-12 w-12 text-error mb-3" />
        <h2 className="text-h3 text-text-primary mb-1">{fetchError}</h2>
        <Button onClick={() => window.location.reload()} variant="secondary" className="mt-3">
          <RotateCcw className="h-4 w-4" /> Retry
        </Button>
      </div>
    );
  }

  // Practice Complete
  if (practice.isComplete) {
    const total = practice.stats.correct + practice.stats.incorrect + practice.stats.skipped;
    const accuracy = total > 0
      ? Math.round((practice.stats.correct / (practice.stats.correct + practice.stats.incorrect || 1)) * 100)
      : 0;

    return (
      <div className="max-w-lg mx-auto py-10 space-y-6 text-center animate-fade-in">
        <CheckCircle2 className="h-16 w-16 text-success mx-auto" />
        <h1 className="text-h1 text-text-primary">Practice Complete</h1>

        <div className="grid grid-cols-3 gap-3">
          <Card compact>
            <p className="text-h2 text-success">{practice.stats.correct}</p>
            <p className="text-caption text-text-tertiary">Correct</p>
          </Card>
          <Card compact>
            <p className="text-h2 text-error">{practice.stats.incorrect}</p>
            <p className="text-caption text-text-tertiary">Wrong</p>
          </Card>
          <Card compact>
            <p className="text-h2 text-text-primary">{accuracy}%</p>
            <p className="text-caption text-text-tertiary">Accuracy</p>
          </Card>
        </div>

        <div className="flex gap-3 justify-center pt-2">
          <Button onClick={() => window.location.reload()}>Practice Again</Button>
          <Button
            variant="secondary"
            onClick={() => router.push(`/books/${bookId}/chapters/${chapterId}`)}
          >
            Back to Chapter
          </Button>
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
    if (optKey === practice.selectedOption) return "selected" as const;
    return "default" as const;
  };

  return (
    <div className="max-w-[720px] mx-auto">
      {/* Immersive header */}
      <div className="flex items-center justify-between mb-1">
        <button
          onClick={() => router.push(`/books/${bookId}/chapters/${chapterId}`)}
          className="inline-flex items-center gap-1 text-body-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> {chapterName || "Back"}
        </button>
        <span className="text-body-sm text-text-tertiary">
          {practice.currentIndex + 1}/{practice.totalQuestions}
        </span>
      </div>

      <ProgressBar
        value={practice.currentIndex + 1}
        max={practice.totalQuestions}
        thin
        className="mb-6"
      />

      {/* Question */}
      <div className="mb-6 animate-fade-in" key={practice.currentIndex}>
        <div className="flex items-center gap-2 mb-3">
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
              state={getOptionState(opt.key)}
              onClick={() => practice.selectOption(opt.key)}
              disabled={practice.phase === "revealed" || practice.isSubmitting}
            />
          ))}
        </div>

        {/* Tags */}
        {q.tags && q.tags.filter((t) => t.tag).length > 0 && (
          <div className="mt-3 flex gap-1.5 flex-wrap">
            {q.tags.filter((t) => t.tag).map((t) => (
              <span key={t.tag.name} className="text-caption text-text-tertiary bg-surface-tertiary px-2 py-0.5 rounded-full">
                {t.tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Explanation */}
      {practice.phase === "revealed" && (
        <div className="animate-slide-down mb-6">
          {/* Result indicator */}
          <div className={`flex items-center gap-2 mb-3 ${practice.isCorrect ? "text-success" : "text-error"}`}>
            {practice.isCorrect ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <XCircle className="h-5 w-5" />
            )}
            <span className="text-body font-medium">
              {practice.isCorrect ? "Correct!" : "Incorrect"}
            </span>
          </div>

          {practice.explanation1 && (
            <div className="p-4 rounded-[10px] bg-surface-tertiary border border-border-default mb-3">
              <p className="text-body text-text-secondary leading-relaxed">
                <MathText text={practice.explanation1} />
              </p>
            </div>
          )}

          {practice.explanation2 && (
            <button
              onClick={practice.toggleExplanation}
              className="flex items-center gap-2 text-body-sm text-accent hover:underline cursor-pointer mb-2"
            >
              <Lightbulb className="h-4 w-4" />
              {practice.showExplanation ? "Hide AI Explanation" : "Explain with AI"}
              {practice.showExplanation ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}

          {practice.showExplanation && practice.explanation2 && (
            <div className="p-4 rounded-[10px] bg-accent-subtle border border-accent/20 animate-slide-down">
              <p className="text-body text-text-secondary leading-relaxed">
                <MathText text={practice.explanation2} />
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {practice.error && (
        <div className="mb-4 p-3 rounded-[8px] bg-error-bg text-error text-body-sm">
          {practice.error}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-border-default">
        <Button
          variant="ghost"
          size="sm"
          onClick={practice.previousQuestion}
          disabled={practice.currentIndex === 0}
        >
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>

        {practice.phase === "answering" ? (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={practice.skip}>
              Skip <SkipForward className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              onClick={() => practice.submitAnswer(timer.timeMs)}
              disabled={!practice.selectedOption}
              loading={practice.isSubmitting}
            >
              Submit Answer
            </Button>
          </div>
        ) : (
          <Button size="sm" onClick={practice.nextQuestion}>
            Next <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
