"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import MathText from "@/components/ui/MathText";
import { ArrowLeft, CheckCircle2, XCircle, ChevronDown, Loader2 } from "lucide-react";

interface TestAnswer {
  id: string;
  selectedOption: string | null;
  isFlagged: boolean;
  question: {
    id: string;
    questionText: string;
    explanation1: string | null;
    options: { key: string; text: string; isCorrect: boolean }[];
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
  const [expandedQ, setExpandedQ] = useState<Set<string>>(new Set());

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center py-20">
        <h2 className="text-h2 text-text-primary">Test not found</h2>
        <Button variant="secondary" onClick={() => router.push("/dashboard")} className="mt-4">
          Go to Dashboard
        </Button>
      </div>
    );
  }

  const correctCount = session.answers.filter((a) => {
    if (!a.selectedOption) return false;
    const correctOpt = a.question.options.find((o) => o.isCorrect);
    return correctOpt?.key === a.selectedOption;
  }).length;

  const answeredCount = session.answers.filter((a) => a.selectedOption).length;
  const timeTaken = session.submittedAt && session.startedAt
    ? new Date(session.submittedAt).getTime() - new Date(session.startedAt).getTime()
    : 0;
  const minutes = Math.floor(timeTaken / 60000);
  const seconds = Math.floor((timeTaken % 60000) / 1000);

  return (
    <div className="max-w-[720px] mx-auto space-y-6 animate-fade-in">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1 text-body-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Score */}
      <div className="text-center py-6">
        <div
          className={`text-display mb-1 ${
            session.score! >= 70 ? "text-success" : session.score! >= 50 ? "text-warning" : "text-error"
          }`}
        >
          {session.score}%
        </div>
        <h1 className="text-h2 text-text-primary mb-1">Test Complete</h1>
        <p className="text-body text-text-secondary">
          {session.chapter.book.name} &middot; {session.chapter.name}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card compact className="text-center">
          <p className="text-h2 text-success">{correctCount}</p>
          <p className="text-caption text-text-tertiary">Correct</p>
        </Card>
        <Card compact className="text-center">
          <p className="text-h2 text-error">{answeredCount - correctCount}</p>
          <p className="text-caption text-text-tertiary">Wrong</p>
        </Card>
        <Card compact className="text-center">
          <p className="text-h2 text-text-primary">{minutes}:{String(seconds).padStart(2, "0")}</p>
          <p className="text-caption text-text-tertiary">Time</p>
        </Card>
      </div>

      {/* Review */}
      <div>
        <h2 className="text-h3 text-text-primary mb-3">Review Answers</h2>
        <div className="bg-surface-secondary border border-border-default rounded-[12px] divide-y divide-border-default overflow-hidden">
          {session.answers.map((a, i) => {
            const correctOpt = a.question.options.find((o) => o.isCorrect);
            const isCorrect = correctOpt?.key === a.selectedOption;
            const isExpanded = expandedQ.has(a.id);

            return (
              <div key={a.id} className="px-4 py-3">
                <button
                  onClick={() => {
                    const next = new Set(expandedQ);
                    isExpanded ? next.delete(a.id) : next.add(a.id);
                    setExpandedQ(next);
                  }}
                  className="w-full flex items-center gap-3 text-left cursor-pointer"
                >
                  <span className="text-caption text-text-tertiary w-6 shrink-0">
                    Q{i + 1}
                  </span>
                  <span className="flex-1 text-body text-text-primary truncate">
                    <MathText text={a.question.questionText} />
                  </span>
                  {a.selectedOption ? (
                    isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-error shrink-0" />
                    )
                  ) : (
                    <span className="text-caption text-text-tertiary shrink-0">Skipped</span>
                  )}
                  <ChevronDown
                    className={`h-4 w-4 text-text-tertiary shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  />
                </button>

                {isExpanded && (
                  <div className="mt-3 ml-9 space-y-2 animate-slide-down">
                    {!isCorrect && a.selectedOption && (
                      <p className="text-body-sm text-error">
                        Your answer: {a.selectedOption} &middot; Correct: {correctOpt?.key}
                      </p>
                    )}
                    {a.question.explanation1 && (
                      <div className="p-3 rounded-[8px] bg-surface-tertiary text-body-sm text-text-secondary">
                        <MathText text={a.question.explanation1} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex gap-3 justify-center pt-2">
        <Button onClick={() => router.push(`/books/${session.chapter.book.id}`)}>
          Back to Book
        </Button>
        <Button variant="secondary" onClick={() => router.push("/dashboard")}>
          Dashboard
        </Button>
      </div>
    </div>
  );
}
