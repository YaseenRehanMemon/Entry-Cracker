"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import QuestionReviewCard from "@/components/ui/QuestionReviewCard";
import { formatDuration, pickExplanation } from "@/lib/utils";

interface FlpAnswer {
  id: string;
  selectedOption: string | null;
  isFlagged: boolean;
  sectionName: string | null;
  question: {
    id: string;
    questionText: string;
    explanation1: string | null;
    explanation2: string | null;
    options: { key: string; text: string; isCorrect: boolean }[];
  };
}

interface FlpSessionData {
  id: string;
  score: number;
  totalQuestions: number;
  timeLimitMs: number;
  startedAt: string;
  submittedAt: string;
  book: { id: string; name: string };
  answers: FlpAnswer[];
}

interface FlpResultsClientProps {
  bookId: string;
  sessionId: string;
}

export default function FlpResultsClient({ bookId, sessionId }: FlpResultsClientProps) {
  const router = useRouter();
  const [session, setSession] = useState<FlpSessionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      try {
        const response = await fetch(`/api/flp/${sessionId}`);
        if (!response.ok) throw new Error();
        const data = await response.json();
        setSession(data.session);
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, [sessionId]);

  const explanations = useMemo(() => {
    if (!session) return new Map<string, string | null>();
    const map = new Map<string, string | null>();
    for (const answer of session.answers) {
      map.set(
        answer.id,
        pickExplanation(answer.question.explanation1, answer.question.explanation2)
      );
    }
    return map;
  }, [session]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-primary">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-surface-primary">
        <div className="text-center py-20">
          <h2 className="text-h2 text-text-primary">Result not found</h2>
          <Button variant="secondary" onClick={() => router.push("/mock-tests")} className="mt-4">
            Back to Mock Tests
          </Button>
        </div>
      </div>
    );
  }

  const correctCount = session.answers.filter((answer) => {
    if (!answer.selectedOption) return false;
    return answer.question.options.find((option) => option.isCorrect)?.key === answer.selectedOption;
  }).length;

  const answeredCount = session.answers.filter((answer) => answer.selectedOption).length;
  const wrongCount = answeredCount - correctCount;
  const unattemptedCount = session.answers.length - answeredCount;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const timeTaken =
    session.submittedAt && session.startedAt
      ? new Date(session.submittedAt).getTime() - new Date(session.startedAt).getTime()
      : 0;
  const avgTime = answeredCount > 0 ? Math.round(timeTaken / answeredCount) : 0;

  const sectionStats = session.answers.reduce((acc, answer) => {
    const sectionName = answer.sectionName ?? "General";
    const current = acc.get(sectionName) ?? { total: 0, correct: 0, answered: 0 };
    current.total += 1;
    if (answer.selectedOption) {
      current.answered += 1;
      const isCorrect =
        answer.question.options.find((option) => option.isCorrect)?.key === answer.selectedOption;
      if (isCorrect) current.correct += 1;
    }
    acc.set(sectionName, current);
    return acc;
  }, new Map<string, { total: number; correct: number; answered: number }>());

  return (
    <div className="min-h-screen bg-surface-primary animate-fade-in">
      <div className="max-w-[900px] mx-auto px-5 lg:px-8 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push(`/mock-tests/${bookId}`)}
            className="inline-flex items-center gap-1.5 text-body-sm text-text-secondary hover:text-text-primary transition-colors cursor-pointer font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back to FLP
          </button>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => router.push("/mock-tests")}>
              Mock Tests
            </Button>
          </div>
        </div>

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
          <h1 className="text-h2 text-text-primary mt-2">Full Paper Complete</h1>
          <p className="text-body text-text-secondary mt-1">
            {session.book.name}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Correct", value: correctCount, tone: "success" as const },
            { label: "Wrong", value: wrongCount, tone: "error" as const },
            { label: "Skipped", value: unattemptedCount, tone: "warning" as const },
            { label: "Accuracy", value: `${accuracy}%`, tone: "accent" as const },
          ].map((stat) => (
            <div key={stat.label} className="bg-surface-secondary border border-border-default rounded-lg p-4 text-center">
              <p className="text-caption text-text-tertiary">{stat.label}</p>
              <p className="text-h1 text-text-primary mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border-default bg-surface-secondary p-4">
            <p className="text-caption text-text-tertiary">Average Time</p>
            <p className="text-h2 text-text-primary mt-1">{formatDuration(avgTime)}</p>
          </div>
          <div className="rounded-xl border border-border-default bg-surface-secondary p-4">
            <p className="text-caption text-text-tertiary">Total Time</p>
            <p className="text-h2 text-text-primary mt-1">{formatDuration(timeTaken)}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border-default bg-surface-secondary p-5">
          <h2 className="text-h3 text-text-primary">Section Breakdown</h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {Array.from(sectionStats.entries()).map(([sectionName, stats]) => (
              <div key={sectionName} className="rounded-xl border border-border-default bg-surface-primary/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-body font-semibold text-text-primary">{sectionName}</span>
                  <Badge variant="outline">{stats.total} Qs</Badge>
                </div>
                <p className="mt-3 text-body-sm text-text-secondary">
                  Correct: {stats.correct} · Answered: {stats.answered}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-h2 text-text-primary mb-4">Question Review</h2>
          <div className="space-y-4">
            {session.answers.map((answer, index) => (
              <div key={answer.id} className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{answer.sectionName ?? "General"}</Badge>
                </div>
                <QuestionReviewCard
                  index={index}
                  questionText={answer.question.questionText}
                  options={answer.question.options}
                  selectedOption={answer.selectedOption}
                  explanation={explanations.get(answer.id)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
