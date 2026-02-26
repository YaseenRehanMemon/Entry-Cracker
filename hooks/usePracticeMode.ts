"use client";

import { useState, useCallback } from "react";
import type { QuestionWithOptions, PracticePhase } from "@/types";

interface PracticeState {
  currentIndex: number;
  phase: PracticePhase;
  selectedOption: string | null;
  isCorrect: boolean | null;
  correctOption: string | null;
  explanation1: string | null;
  explanation2: string | null;
  showExplanation: boolean;
  stats: { correct: number; incorrect: number; skipped: number };
  isSubmitting: boolean;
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
    explanation1: null,
    explanation2: null,
    showExplanation: false,
    stats: { correct: 0, incorrect: 0, skipped: 0 },
    isSubmitting: false,
    error: null,
    isComplete: false,
  });

  const currentQuestion = questions[state.currentIndex] || null;

  const selectOption = useCallback((key: string) => {
    setState((s) => {
      if (s.phase !== "answering") return s;
      return { ...s, selectedOption: key, error: null };
    });
  }, []);

  const submitAnswer = useCallback(
    async (timeTakenMs: number) => {
      if (!currentQuestion || !state.selectedOption) return;

      setState((s) => ({ ...s, isSubmitting: true, error: null }));

      try {
        const res = await fetch("/api/practice/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionId: currentQuestion.id,
            selectedOption: state.selectedOption,
            timeTakenMs,
          }),
        });

        if (!res.ok) throw new Error("Failed to submit");

        const data = await res.json();

        setState((s) => ({
          ...s,
          phase: "revealed",
          isCorrect: data.isCorrect,
          correctOption: data.correctOption,
          explanation1: data.explanation1,
          explanation2: data.explanation2,
          isSubmitting: false,
          stats: {
            ...s.stats,
            correct: s.stats.correct + (data.isCorrect ? 1 : 0),
            incorrect: s.stats.incorrect + (data.isCorrect ? 0 : 1),
          },
        }));
      } catch {
        setState((s) => ({
          ...s,
          isSubmitting: false,
          error: "Failed to submit answer. Please try again.",
        }));
      }
    },
    [currentQuestion, state.selectedOption]
  );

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
        explanation1: null,
        explanation2: null,
        showExplanation: false,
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
        explanation1: null,
        explanation2: null,
        showExplanation: false,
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
        explanation1: null,
        explanation2: null,
        showExplanation: false,
        error: null,
        stats: { ...s.stats, skipped: s.stats.skipped + 1 },
      };
    });
  }, [questions.length]);

  const toggleExplanation = useCallback(() => {
    setState((s) => ({ ...s, showExplanation: !s.showExplanation }));
  }, []);

  return {
    ...state,
    currentQuestion,
    totalQuestions: questions.length,
    selectOption,
    submitAnswer,
    nextQuestion,
    previousQuestion,
    skip,
    toggleExplanation,
  };
}
