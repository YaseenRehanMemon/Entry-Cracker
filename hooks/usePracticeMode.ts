"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { QuestionWithOptions, PracticePhase } from "@/types";

export interface QuestionResult {
  selectedOption: string;
  isCorrect: boolean;
  correctOption: string;
  explanation: string | null;
  timeTakenMs: number;
}

interface UsePracticeModeOptions {
  questions: QuestionWithOptions[];
  totalQuestions: number;
}

interface PracticeState {
  currentIndex: number;
  phase: PracticePhase;
  selectedOption: string | null;
  isCorrect: boolean | null;
  correctOption: string | null;
  explanation: string | null;
  showExplanation: boolean;
  explanationLoading: boolean;
  stats: { correct: number; incorrect: number; skipped: number };
  error: string | null;
  isComplete: boolean;
  inReview: boolean;
  waitingForNextPage: boolean;
}

function pickExplanation(q: QuestionWithOptions): string | null {
  const e1 = q.explanation1;
  const e2 = q.explanation2;
  if (e1 && e2) return Math.random() < 0.5 ? e1 : e2;
  return e1 || e2 || null;
}

export default function usePracticeMode({ questions, totalQuestions }: UsePracticeModeOptions) {
  const [state, setState] = useState<PracticeState>({
    currentIndex: 0,
    phase: "answering",
    selectedOption: null,
    isCorrect: null,
    correctOption: null,
    explanation: null,
    showExplanation: false,
    explanationLoading: false,
    stats: { correct: 0, incorrect: 0, skipped: 0 },
    error: null,
    isComplete: false,
    inReview: false,
    waitingForNextPage: false,
  });

  // Track per-question results (index → result)
  const resultsRef = useRef<Map<number, QuestionResult>>(new Map());
  // Pre-picked explanations for review (index → explanation), computed once on save & quit
  const reviewExplanationsRef = useRef<Map<number, string | null>>(new Map());

  const currentQuestion = questions[state.currentIndex] || null;

  const answerQuestion = useCallback(
    (optionKey: string, timeTakenMs: number) => {
      if (!currentQuestion) return;

      const correctOpt = currentQuestion.options.find((o) => o.isCorrect);
      const isCorrect = correctOpt?.key === optionKey;
      const explanation = pickExplanation(currentQuestion);

      // Store result
      resultsRef.current.set(state.currentIndex, {
        selectedOption: optionKey,
        isCorrect,
        correctOption: correctOpt?.key || "",
        explanation,
        timeTakenMs,
      });

      setState((s) => {
        if (s.phase !== "answering") return s;
        return {
          ...s,
          phase: "revealed",
          selectedOption: optionKey,
          isCorrect,
          correctOption: correctOpt?.key || null,
          explanation,
          showExplanation: false,
          explanationLoading: false,
          stats: {
            ...s.stats,
            correct: s.stats.correct + (isCorrect ? 1 : 0),
            incorrect: s.stats.incorrect + (isCorrect ? 0 : 1),
          },
          error: null,
        };
      });

      // Fire-and-forget: record attempt in background
      fetch("/api/practice/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          selectedOption: optionKey,
          timeTakenMs,
        }),
      }).catch(() => {});
    },
    [currentQuestion, state.currentIndex]
  );

  const showExplanationWithDelay = useCallback(() => {
    setState((s) => ({ ...s, explanationLoading: true }));
    setTimeout(() => {
      setState((s) => ({ ...s, explanationLoading: false, showExplanation: true }));
    }, 500);
  }, []);

  const buildReviewExplanations = useCallback(() => {
    const explanations = new Map<number, string | null>();
    for (let i = 0; i < questions.length; i++) {
      const result = resultsRef.current.get(i);
      if (result) {
        explanations.set(i, result.explanation);
      } else {
        explanations.set(i, pickExplanation(questions[i]));
      }
    }
    reviewExplanationsRef.current = explanations;
  }, [questions]);

  const saveAndQuit = useCallback(() => {
    buildReviewExplanations();
    setState((s) => ({ ...s, inReview: true }));
  }, [buildReviewExplanations]);

  const restoreOrReset = useCallback(
    (index: number): Partial<PracticeState> => {
      const prev = resultsRef.current.get(index);
      if (prev) {
        return {
          currentIndex: index,
          phase: "revealed",
          selectedOption: prev.selectedOption,
          isCorrect: prev.isCorrect,
          correctOption: prev.correctOption,
          explanation: prev.explanation,
          showExplanation: false,
          explanationLoading: false,
          error: null,
        };
      }
      return {
        currentIndex: index,
        phase: "answering",
        selectedOption: null,
        isCorrect: null,
        correctOption: null,
        explanation: null,
        showExplanation: false,
        explanationLoading: false,
        error: null,
      };
    },
    []
  );

  const nextQuestion = useCallback(() => {
    setState((s) => {
      const nextIndex = s.currentIndex + 1;
      if (nextIndex >= totalQuestions) {
        buildReviewExplanations();
        return { ...s, isComplete: true };
      }
      if (nextIndex >= questions.length) {
        return { ...s, waitingForNextPage: true };
      }
      return { ...s, ...restoreOrReset(nextIndex) };
    });
  }, [totalQuestions, questions.length, buildReviewExplanations, restoreOrReset]);

  const previousQuestion = useCallback(() => {
    setState((s) => {
      if (s.currentIndex <= 0) return s;
      return { ...s, ...restoreOrReset(s.currentIndex - 1) };
    });
  }, [restoreOrReset]);

  const skip = useCallback(() => {
    setState((s) => {
      const nextIndex = s.currentIndex + 1;
      const newStats = { ...s.stats, skipped: s.stats.skipped + 1 };
      if (nextIndex >= totalQuestions) {
        buildReviewExplanations();
        return { ...s, isComplete: true, stats: newStats };
      }
      if (nextIndex >= questions.length) {
        return { ...s, waitingForNextPage: true, stats: newStats };
      }
      return {
        ...s,
        currentIndex: nextIndex,
        phase: "answering",
        selectedOption: null,
        isCorrect: null,
        correctOption: null,
        explanation: null,
        showExplanation: false,
        explanationLoading: false,
        error: null,
        stats: newStats,
      };
    });
  }, [totalQuestions, questions.length, buildReviewExplanations]);

  // Auto-advance when new questions arrive and we were waiting
  useEffect(() => {
    if (state.waitingForNextPage && state.currentIndex + 1 < questions.length) {
      setState((s) => ({
        ...s,
        ...restoreOrReset(s.currentIndex + 1),
        waitingForNextPage: false,
      }));
    }
  }, [questions.length, state.waitingForNextPage, state.currentIndex, restoreOrReset]);

  return {
    ...state,
    currentQuestion,
    totalQuestions,
    results: resultsRef.current,
    reviewExplanations: reviewExplanationsRef.current,
    answerQuestion,
    showExplanationWithDelay,
    saveAndQuit,
    nextQuestion,
    previousQuestion,
    skip,
  };
}
