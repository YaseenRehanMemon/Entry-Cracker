"use client";

import { useCallback, useRef, useState } from "react";
import type { Difficulty, QuestionOption } from "@/types";

interface FlpQuestion {
  id: string;
  questionText: string;
  difficulty: Difficulty;
  sectionName: string | null;
  options: QuestionOption[];
  explanation1?: string | null;
  explanation2?: string | null;
  tags?: { tag: { name: string } }[];
}

interface FlpResults {
  score: number;
  correct: number;
  total: number;
  answered: number;
  sectionBreakdown?: Array<{
    sectionName: string;
    correct: number;
    total: number;
    answered: number;
  }>;
}

interface FlpState {
  sessionId: string | null;
  questions: FlpQuestion[];
  answers: Map<string, string>;
  flagged: Set<string>;
  currentIndex: number;
  status: "idle" | "loading" | "active" | "submitting" | "completed";
  results: FlpResults | null;
  error: string | null;
  timeLimitMs: number;
  startedAt: string | null;
}

export default function useFlpTestMode() {
  const [state, setState] = useState<FlpState>({
    sessionId: null,
    questions: [],
    answers: new Map(),
    flagged: new Set(),
    currentIndex: 0,
    status: "idle",
    results: null,
    error: null,
    timeLimitMs: 0,
    startedAt: null,
  });

  const sessionIdRef = useRef<string | null>(null);

  const loadSession = useCallback(async (sessionId: string) => {
    setState((prev) => ({ ...prev, status: "loading", error: null }));

    try {
      const response = await fetch(`/api/flp/${sessionId}`);
      if (!response.ok) throw new Error("Failed to load FLP session");

      const data = await response.json();
      const session = data.session;

      if (session.status === "COMPLETED") {
        setState((prev) => ({
          ...prev,
          sessionId,
          status: "completed",
          error: null,
        }));
        return { completed: true };
      }

      sessionIdRef.current = session.id;

      const answerMap = new Map<string, string>();
      const flaggedSet = new Set<string>();

      for (const answer of session.answers) {
        if (answer.selectedOption) {
          answerMap.set(answer.questionId, answer.selectedOption);
        }
        if (answer.isFlagged) {
          flaggedSet.add(answer.questionId);
        }
      }

      setState({
        sessionId: session.id,
        questions: session.answers.map((answer: {
          question: FlpQuestion;
          sectionName: string | null;
        }) => ({
          ...answer.question,
          sectionName: answer.sectionName,
        })),
        answers: answerMap,
        flagged: flaggedSet,
        currentIndex: 0,
        status: "active",
        results: null,
        error: null,
        timeLimitMs: session.timeLimitMs,
        startedAt: session.startedAt,
      });

      return { completed: false, session };
    } catch {
      setState((prev) => ({
        ...prev,
        status: "idle",
        error: "Failed to load full paper. Please try again.",
      }));
      return { completed: false };
    }
  }, []);

  const selectAnswer = useCallback(async (questionId: string, optionKey: string) => {
    setState((prev) => {
      const nextAnswers = new Map(prev.answers);
      nextAnswers.set(questionId, optionKey);
      return { ...prev, answers: nextAnswers };
    });

    if (sessionIdRef.current) {
      try {
        await fetch(`/api/flp/${sessionIdRef.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId, selectedOption: optionKey }),
        });
      } catch {
        // Keep UI optimistic.
      }
    }
  }, []);

  const toggleFlag = useCallback(async (questionId: string) => {
    let isFlagged = false;
    setState((prev) => {
      const nextFlagged = new Set(prev.flagged);
      isFlagged = !nextFlagged.has(questionId);
      if (isFlagged) nextFlagged.add(questionId);
      else nextFlagged.delete(questionId);
      return { ...prev, flagged: nextFlagged };
    });

    if (sessionIdRef.current) {
      try {
        await fetch(`/api/flp/${sessionIdRef.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId, isFlagged }),
        });
      } catch {
        // Keep UI optimistic.
      }
    }
  }, []);

  const goTo = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      currentIndex: Math.max(0, Math.min(index, prev.questions.length - 1)),
    }));
  }, []);

  const next = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentIndex: Math.min(prev.currentIndex + 1, prev.questions.length - 1),
    }));
  }, []);

  const prev = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentIndex: Math.max(prev.currentIndex - 1, 0),
    }));
  }, []);

  const submitTest = useCallback(async () => {
    if (!sessionIdRef.current) return;

    setState((prev) => ({ ...prev, status: "submitting" }));

    try {
      const response = await fetch("/api/flp/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionIdRef.current }),
      });

      if (!response.ok) throw new Error("Failed to submit FLP");

      const data = await response.json();
      setState((prev) => ({
        ...prev,
        status: "completed",
        results: {
          score: data.score,
          correct: data.correct,
          total: data.total,
          answered: data.answered,
          sectionBreakdown: data.sectionBreakdown,
        },
      }));
    } catch {
      setState((prev) => ({
        ...prev,
        status: "active",
        error: "Failed to submit full paper. Please try again.",
      }));
    }
  }, []);

  return {
    ...state,
    currentQuestion: state.questions[state.currentIndex] || null,
    loadSession,
    selectAnswer,
    toggleFlag,
    goTo,
    next,
    prev,
    submitTest,
  };
}
