"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import QuestionReviewCard from "@/components/ui/QuestionReviewCard";
import { ArrowLeft, Loader2 } from "lucide-react";
import { pickExplanation, formatDuration } from "@/lib/utils";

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
      map.set(a.id, pickExplanation(a.question.explanation1, a.question.explanation2));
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
              <p className="text-h2 text-text-primary mt-1">{formatDuration(avgTime)}</p>
              <p className="text-caption text-text-secondary mt-0.5">per attempted question</p>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">Total Time</p>
              <p className="text-h2 text-text-primary mt-1">{formatDuration(timeTaken)}</p>
              <p className="text-caption text-text-secondary mt-0.5">completion time</p>
            </div>
          </div>
        </div>

        {/* Question Review */}
        <div>
          <h2 className="text-h2 text-text-primary mb-4">Question Review</h2>
          <div className="space-y-4">
            {session.answers.map((a, i) => (
              <QuestionReviewCard
                key={a.id}
                index={i}
                questionText={a.question.questionText}
                options={a.question.options}
                selectedOption={a.selectedOption}
                explanation={explanations.get(a.id)}
              />
            ))}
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
