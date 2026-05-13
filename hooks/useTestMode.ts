"use client";

import { useState, useCallback, useRef } from "react";
import type { QuestionWithOptions } from "@/types";

interface TestResults {
  score: number;
  correct: number;
  total: number;
  answered: number;
}

interface TestState {
  sessionId: string | null;
  questions: QuestionWithOptions[];
  answers: Map<string, string>;
  flagged: Set<string>;
  currentIndex: number;
  status: "idle" | "loading" | "active" | "submitting" | "completed";
  results: TestResults | null;
  error: string | null;
  timeLimitMs: number;
}

export default function useTestMode() {
  const [state, setState] = useState<TestState>({
    sessionId: null,
    questions: [],
    answers: new Map(),
    flagged: new Set(),
    currentIndex: 0,
    status: "idle",
    results: null,
    error: null,
    timeLimitMs: 0,
  });

  const sessionIdRef = useRef<string | null>(null);

  const startTest = useCallback(async (
    chapterId: string,
    questionCount = 20,
    timeLimitMs = 30 * 60 * 1000,
    difficulty?: "EASY" | "MEDIUM" | "HARD"
  ) => {
    setState((s) => ({ ...s, status: "loading", error: null }));

    try {
      const res = await fetch("/api/test/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId, questionCount, timeLimitMs, difficulty }),
      });

      if (!res.ok) throw new Error("Failed to start test");

      const data = await res.json();
      sessionIdRef.current = data.sessionId;

      setState({
        sessionId: data.sessionId,
        questions: data.questions,
        answers: new Map(),
        flagged: new Set(),
        currentIndex: 0,
        status: "active",
        results: null,
        error: null,
        timeLimitMs: data.timeLimitMs,
      });
    } catch {
      setState((s) => ({
        ...s,
        status: "idle",
        error: "Failed to start test. Please try again.",
      }));
    }
  }, []);

  const selectAnswer = useCallback(async (questionId: string, optionKey: string) => {
    setState((s) => {
      const newAnswers = new Map(s.answers);
      newAnswers.set(questionId, optionKey);
      return { ...s, answers: newAnswers };
    });

    // Persist answer to server
    if (sessionIdRef.current) {
      try {
        await fetch(`/api/test/${sessionIdRef.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId, selectedOption: optionKey }),
        });
      } catch {
        // Retry once
        try {
          await fetch(`/api/test/${sessionIdRef.current}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ questionId, selectedOption: optionKey }),
          });
        } catch (err) { console.error("[useTestMode] answer persist failed:", err); }
      }
    }
  }, []);

  const toggleFlag = useCallback(async (questionId: string) => {
    let newFlagged: boolean;
    setState((s) => {
      const flagSet = new Set(s.flagged);
      newFlagged = !flagSet.has(questionId);
      if (newFlagged) flagSet.add(questionId);
      else flagSet.delete(questionId);
      return { ...s, flagged: flagSet };
    });

    if (sessionIdRef.current) {
      try {
        await fetch(`/api/test/${sessionIdRef.current}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId, isFlagged: newFlagged! }),
        });
      } catch { /* silent */ }
    }
  }, []);

  const goTo = useCallback((index: number) => {
    setState((s) => ({
      ...s,
      currentIndex: Math.max(0, Math.min(index, s.questions.length - 1)),
    }));
  }, []);

  const next = useCallback(() => {
    setState((s) => ({
      ...s,
      currentIndex: Math.min(s.currentIndex + 1, s.questions.length - 1),
    }));
  }, []);

  const prev = useCallback(() => {
    setState((s) => ({
      ...s,
      currentIndex: Math.max(s.currentIndex - 1, 0),
    }));
  }, []);

  const submitTest = useCallback(async () => {
    if (!sessionIdRef.current) return;

    setState((s) => ({ ...s, status: "submitting" }));

    try {
      const res = await fetch("/api/test/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionIdRef.current }),
      });

      if (!res.ok) throw new Error("Failed to submit test");

      const data = await res.json();
      setState((s) => ({
        ...s,
        status: "completed",
        results: {
          score: data.score,
          correct: data.correct,
          total: data.total,
          answered: data.answered,
        },
      }));
    } catch {
      setState((s) => ({
        ...s,
        status: "active",
        error: "Failed to submit test. Please try again.",
      }));
    }
  }, []);

  const currentQuestion = state.questions[state.currentIndex] || null;

  return {
    ...state,
    currentQuestion,
    startTest,
    selectAnswer,
    toggleFlag,
    goTo,
    next,
    prev,
    submitTest,
  };
}
