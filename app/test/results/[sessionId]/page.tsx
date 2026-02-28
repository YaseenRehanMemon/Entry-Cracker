"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import MathText from "@/components/ui/MathTextDynamic";
import { ArrowLeft, Loader2, RotateCcw } from "lucide-react";

interface TestAnswer {
  id: string;
  selectedOption: string | null;
  isFlagged: boolean;
  question: {
    id: string;
    questionText: string;
    explanation1: string | null;
    explanation2: string | null;
    options: { key: string; text: string; isCorrect: boolean }[];
    tags?: { tag: { name: string } }[];
  };
}

interface SessionData {
  id: string;
  score: number;
  totalQuestions: number;
  timeLimitMs: number;
  startedAt: string;
  submittedAt: string;
  chapter: { name: string; book: { id: string; name: string } };
  answers: TestAnswer[];
}

function pickExplanation(q: TestAnswer["question"]): string | null {
  const e1 = q.explanation1;
  const e2 = q.explanation2;
  if (e1 && e2) return Math.random() < 0.5 ? e1 : e2;
  return e1 || e2 || null;
}

function formatTime(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

export default function TestResultsPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/test/${sessionId}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setSession(data.session);
      } catch {
        // Error handled by null session
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [sessionId]);

  // Pre-pick one random explanation per question (stable across re-renders)
  const explanations = useMemo(() => {
    if (!session) return new Map<string, string | null>();
    const map = new Map<string, string | null>();
    for (const a of session.answers) {
      map.set(a.id, pickExplanation(a.question));
    }
    return map;
  }, [session]);

  if (loading) {
    return (
      <div className="dark min-h-screen bg-surface-primary">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="dark min-h-screen bg-surface-primary">
        <div className="text-center py-20">
          <h2 className="text-h2 text-text-primary">Test not found</h2>
          <Button variant="secondary" onClick={() => router.push("/dashboard")} className="mt-4">
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const correctCount = session.answers.filter((a) => {
    if (!a.selectedOption) return false;
    return a.question.options.find((o) => o.isCorrect)?.key === a.selectedOption;
  }).length;

  const answeredCount = session.answers.filter((a) => a.selectedOption).length;
  const wrongCount = answeredCount - correctCount;
  const unattemptedCount = session.answers.length - answeredCount;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const timeTaken =
    session.submittedAt && session.startedAt
      ? new Date(session.submittedAt).getTime() - new Date(session.startedAt).getTime()
      : 0;
  const avgTime = answeredCount > 0 ? Math.round(timeTaken / answeredCount) : 0;

  const chapterDisplayName = session.chapter.name.split(" - ")[0];
  const bookId = session.chapter.book.id;

  return (
    <div className="dark min-h-screen bg-surface-primary animate-fade-in">
      <div className="max-w-[760px] mx-auto px-5 lg:px-8 py-8 space-y-8">
        {/* Top actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => router.push(`/books/${bookId}`)}
            >
              Back to Book
            </Button>
            <Button size="sm" onClick={() => router.push("/dashboard")}>
              Dashboard
            </Button>
          </div>
        </div>

        {/* Score header */}
        <div className="text-center py-4">
          <p
            className={`text-display ${
              session.score >= 70
                ? "text-success"
                : session.score >= 50
                  ? "text-warning"
                  : "text-error"
            }`}
          >
            {session.score}%
          </p>
          <h1 className="text-h2 text-text-primary mt-2">Test Complete</h1>
          <p className="text-body text-text-secondary mt-1">
            {session.chapter.book.name} · {chapterDisplayName}
          </p>
        </div>

        {/* Performance Analysis */}
        <div>
          <h2 className="text-h2 text-text-primary mb-4">Performance Analysis</h2>
          {/* Main score + stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center border-l-[3px] border-l-success">
              <p className="text-caption text-text-tertiary">Correct</p>
              <p className="text-h1 text-success mt-1">{correctCount}</p>
              <p className="text-caption text-text-secondary mt-0.5">
                {accuracy}% accuracy
              </p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center border-l-[3px] border-l-error">
              <p className="text-caption text-text-tertiary">Wrong</p>
              <p className="text-h1 text-error mt-1">{wrongCount}</p>
              <p className="text-caption text-text-secondary mt-0.5">
                incorrect answers
              </p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center border-l-[3px] border-l-warning">
              <p className="text-caption text-text-tertiary">Unattempted</p>
              <p className="text-h1 text-warning mt-1">{unattemptedCount}</p>
              <p className="text-caption text-text-secondary mt-0.5">
                not answered
              </p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center border-l-[3px] border-l-accent">
              <p className="text-caption text-text-tertiary">Attempted</p>
              <p className="text-h1 text-text-primary mt-1">{answeredCount}/{session.answers.length}</p>
              <p className="text-caption text-text-secondary mt-0.5">
                questions
              </p>
            </div>
          </div>
          {/* Time stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">Average Time</p>
              <p className="text-h2 text-text-primary mt-1">{formatTime(avgTime)}</p>
              <p className="text-caption text-text-secondary mt-0.5">per attempted question</p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">Total Time</p>
              <p className="text-h2 text-text-primary mt-1">{formatTime(timeTaken)}</p>
              <p className="text-caption text-text-secondary mt-0.5">completion time</p>
            </div>
          </div>
        </div>

        {/* Question Review */}
        <div>
          <h2 className="text-h2 text-text-primary mb-4">Question Review</h2>
          <div className="space-y-4">
            {session.answers.map((a, i) => {
              const correctOpt = a.question.options.find((o) => o.isCorrect);
              const isCorrect = correctOpt?.key === a.selectedOption;
              const isUnattempted = !a.selectedOption;
              const explanation = explanations.get(a.id);

              let status: "correct" | "incorrect" | "unattempted";
              if (isUnattempted) {
                status = "unattempted";
              } else {
                status = isCorrect ? "correct" : "incorrect";
              }

              return (
                <div
                  key={a.id}
                  className="bg-surface-secondary border border-border-default rounded-lg p-5"
                >
                  {/* Header */}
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
                    <MathText text={a.question.questionText} />
                  </div>

                  {/* Options */}
                  <div className="space-y-2">
                    {a.question.options.map((opt) => {
                      const isCorrectOpt = opt.key === correctOpt?.key;
                      const isUserSelection = a.selectedOption === opt.key;
                      const isWrongSelection = isUserSelection && !isCorrect;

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

        {/* Bottom actions */}
        <div className="flex gap-3 justify-center pt-2">
          <Button onClick={() => router.push(`/books/${bookId}`)}>
            Back to Book
          </Button>
          <Button variant="secondary" onClick={() => router.push("/dashboard")}>
            Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
