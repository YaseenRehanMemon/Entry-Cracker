"use client";

import { useState, useCallback } from "react";
import type { QuestionWithOptions, PracticePhase } from "@/types";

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
}

export default function usePracticeMode(questions: QuestionWithOptions[]) {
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
  });

  const currentQuestion = questions[state.currentIndex] || null;

  // Instant local check — no API call needed for answer validation
  const answerQuestion = useCallback(
    (optionKey: string, timeTakenMs: number) => {
      if (!currentQuestion) return;

      const correctOpt = currentQuestion.options.find((o) => o.isCorrect);
      const isCorrect = correctOpt?.key === optionKey;

      // Pick one random explanation and lock it in state
      const e1 = currentQuestion.explanation1;
      const e2 = currentQuestion.explanation2;
      const explanation = e1 && e2
        ? (Math.random() < 0.5 ? e1 : e2)
        : (e1 || e2 || null);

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
      }).catch(() => {
        // Silently fail — answer is already shown to user
      });
    },
    [currentQuestion]
  );

  const showExplanationWithDelay = useCallback(() => {
    setState((s) => ({ ...s, explanationLoading: true }));
    setTimeout(() => {
      setState((s) => ({ ...s, explanationLoading: false, showExplanation: true }));
    }, 500);
  }, []);

  const nextQuestion = useCallback(() => {
    setState((s) => {
      const nextIndex = s.currentIndex + 1;
      if (nextIndex >= questions.length) {
        return { ...s, isComplete: true };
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
      };
    });
  }, [questions.length]);

  const previousQuestion = useCallback(() => {
    setState((s) => {
      if (s.currentIndex <= 0) return s;
      return {
        ...s,
        currentIndex: s.currentIndex - 1,
        phase: "answering",
        selectedOption: null,
        isCorrect: null,
        correctOption: null,
        explanation: null,
        showExplanation: false,
        explanationLoading: false,
        error: null,
      };
    });
  }, []);

  const skip = useCallback(() => {
    setState((s) => {
      const nextIndex = s.currentIndex + 1;
      if (nextIndex >= questions.length) {
        return { ...s, isComplete: true, stats: { ...s.stats, skipped: s.stats.skipped + 1 } };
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
        stats: { ...s.stats, skipped: s.stats.skipped + 1 },
      };
    });
  }, [questions.length]);

  return {
    ...state,
    currentQuestion,
    totalQuestions: questions.length,
    answerQuestion,
    showExplanationWithDelay,
    nextQuestion,
    previousQuestion,
    skip,
  };
}
