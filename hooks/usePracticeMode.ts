"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import type { QuestionWithOptions, PracticePhase } from "@/types";
import { pickExplanation } from "@/lib/utils";
import {
  saveSessionLocally,
  clearSessionLocally,
  type PersistedPracticeSession,
  type PersistedQuestionResult,
} from "@/lib/practiceSession";

export interface QuestionResult {
  selectedOption: string;
  isCorrect: boolean;
  correctOption: string;
  explanation: string | null;
  timeTakenMs: number;
}

export interface UsePracticeModeOptions {
  questions: QuestionWithOptions[];
  totalQuestions: number;
  chapterId: string;
  bookId: string;
  chapterName: string;
  bookName: string;
  userId: string;
  initialSession: PersistedPracticeSession | null;
  initialElapsedMs: number;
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
  waitingForNextPage: boolean;
}

export default function usePracticeMode({
  questions,
  totalQuestions,
  chapterId,
  bookId,
  chapterName,
  bookName,
  userId,
  initialSession,
  initialElapsedMs,
}: UsePracticeModeOptions) {
  const [state, setState] = useState<PracticeState>(() => {
    if (initialSession && !initialSession.isComplete) {
      return {
        currentIndex: initialSession.currentIndex,
        phase: "answering",
        selectedOption: null,
        isCorrect: null,
        correctOption: null,
        explanation: null,
        showExplanation: false,
        explanationLoading: false,
        stats: initialSession.stats,
        error: null,
        isComplete: false,
        waitingForNextPage: false,
      };
    }
    return {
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
      waitingForNextPage: false,
    };
  });

  // Track per-question results (index → result)
  const resultsRef = useRef<Map<number, QuestionResult>>(
    initialSession
      ? new Map(
          initialSession.results.map(([idx, r]: [number, PersistedQuestionResult]) => [
            idx,
            {
              selectedOption: r.selectedOption,
              isCorrect: r.isCorrect,
              correctOption: r.correctOption,
              explanation: r.explanation,
              timeTakenMs: r.timeTakenMs,
            },
          ])
        )
      : new Map()
  );
  // Pre-picked explanations for review (index → explanation), computed once on save & quit
  const reviewExplanationsRef = useRef<Map<number, string | null>>(new Map());
  const skippedIndicesRef = useRef<Set<number>>(new Set(initialSession?.skippedIndices ?? []));

  // Elapsed time ref for session persistence
  const elapsedMsRef = useRef(initialElapsedMs);

  // Reset state when initialSession changes (user clicks Resume after hook already mounted)
  const prevSessionRef = useRef(initialSession);
  useEffect(() => {
    if (initialSession === prevSessionRef.current) return;
    prevSessionRef.current = initialSession;
    if (initialSession && !initialSession.isComplete) {
      setState({
        currentIndex: initialSession.currentIndex,
        phase: "answering",
        selectedOption: null,
        isCorrect: null,
        correctOption: null,
        explanation: null,
        showExplanation: false,
        explanationLoading: false,
        stats: initialSession.stats,
        error: null,
        isComplete: false,
        waitingForNextPage: false,
      });
      resultsRef.current = new Map(
        initialSession.results.map(([idx, r]: [number, PersistedQuestionResult]) => [
          idx,
          {
            selectedOption: r.selectedOption,
            isCorrect: r.isCorrect,
            correctOption: r.correctOption,
            explanation: r.explanation,
            timeTakenMs: r.timeTakenMs,
          },
        ])
      );
      skippedIndicesRef.current = new Set(initialSession.skippedIndices ?? []);
      elapsedMsRef.current = initialElapsedMs;
    }
  }, [initialSession, initialElapsedMs]);

  const currentQuestion = questions[state.currentIndex] || null;

  // --- Session persistence ---
  const saveSession = useCallback(
    (currentState: PracticeState) => {
      const session: PersistedPracticeSession = {
        version: 1,
        chapterId,
        bookId,
        chapterName,
        bookName,
        totalQuestions,
        currentIndex: currentState.currentIndex,
        stats: currentState.stats,
        results: Array.from(resultsRef.current.entries()),
        skippedIndices: Array.from(skippedIndicesRef.current),
        elapsedMs: elapsedMsRef.current,
        savedAt: Date.now(),
        isComplete: currentState.isComplete,
      };

      saveSessionLocally(userId, session);

      fetch("/api/practice/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId,
          currentIndex: currentState.currentIndex,
          totalQuestions,
          correctCount: currentState.stats.correct,
          incorrectCount: currentState.stats.incorrect,
          skippedCount: currentState.stats.skipped,
          elapsedMs: elapsedMsRef.current,
          isComplete: currentState.isComplete,
          results: Array.from(resultsRef.current.entries()),
        }),
      }).catch(() => {});
    },
    [chapterId, bookId, chapterName, bookName, totalQuestions, userId]
  );

  // Auto-save on state changes
  const hasSavedInitial = useRef(false);
  useEffect(() => {
    if (questions.length === 0) return;
    // Skip the very first render to avoid saving the initial state immediately
    if (!hasSavedInitial.current) {
      hasSavedInitial.current = true;
      // But if restoring a session, do save to update DB lastActiveAt
      if (initialSession) {
        saveSession(state);
      }
      return;
    }
    saveSession(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentIndex, state.stats.correct, state.stats.incorrect, state.stats.skipped, state.isComplete]);

  // --- Heartbeat Sync (Every 30 seconds) ---
  useEffect(() => {
    if (state.isComplete) return;
    
    const interval = setInterval(() => {
      saveSession(stateRef.current);
    }, 30000);

    return () => clearInterval(interval);
  }, [state.isComplete, saveSession]);

  // beforeunload: synchronous localStorage save only
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const onUnload = () => {
      const s = stateRef.current;
      if (s.isComplete) return;
      const session: PersistedPracticeSession = {
        version: 1,
        chapterId,
        bookId,
        chapterName,
        bookName,
        totalQuestions,
        currentIndex: s.currentIndex,
        stats: s.stats,
        results: Array.from(resultsRef.current.entries()),
        skippedIndices: Array.from(skippedIndicesRef.current),
        elapsedMs: elapsedMsRef.current,
        savedAt: Date.now(),
        isComplete: false,
      };
      saveSessionLocally(userId, session);
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [chapterId, bookId, chapterName, bookName, totalQuestions, userId]);

  const clearSession = useCallback(() => {
    clearSessionLocally(userId, chapterId);
    skippedIndicesRef.current.clear();
    fetch("/api/practice/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chapterId,
        currentIndex: 0,
        totalQuestions,
        correctCount: 0,
        incorrectCount: 0,
        skippedCount: 0,
        elapsedMs: 0,
        isComplete: true,
      }),
    }).catch(() => {});
  }, [chapterId, totalQuestions, userId]);

  // Allow the page to update elapsed time
  const updateElapsedMs = useCallback((ms: number) => {
    elapsedMsRef.current = ms;
  }, []);

  // --- Core practice logic ---

  const answerQuestion = useCallback(
    (optionKey: string, timeTakenMs: number) => {
      if (!currentQuestion) return;

      const correctOpt = currentQuestion.options.find((o) => o.isCorrect);
      const isCorrect = correctOpt?.key === optionKey;
      const explanation = pickExplanation(currentQuestion.explanation1, currentQuestion.explanation2);
      const wasSkipped = skippedIndicesRef.current.has(state.currentIndex);
      if (wasSkipped) {
        skippedIndicesRef.current.delete(state.currentIndex);
      }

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
            skipped: s.stats.skipped - (wasSkipped ? 1 : 0),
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
        explanations.set(i, pickExplanation(questions[i].explanation1, questions[i].explanation2));
      }
    }
    reviewExplanationsRef.current = explanations;
  }, [questions]);

  const saveAndQuit = useCallback(() => {
    saveSession(state);
  }, [saveSession, state]);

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
      const wasAlreadySkipped = skippedIndicesRef.current.has(s.currentIndex);
      if (!wasAlreadySkipped) {
        skippedIndicesRef.current.add(s.currentIndex);
      }
      const nextIndex = s.currentIndex + 1;
      const newStats = {
        ...s.stats,
        skipped: s.stats.skipped + (wasAlreadySkipped ? 0 : 1),
      };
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

  return useMemo(() => ({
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
    clearSession,
    updateElapsedMs,
  }), [
    state,
    currentQuestion,
    totalQuestions,
    answerQuestion,
    showExplanationWithDelay,
    saveAndQuit,
    nextQuestion,
    previousQuestion,
    skip,
    clearSession,
    updateElapsedMs,
  ]);
}
