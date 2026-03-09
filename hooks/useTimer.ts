"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseTimerOptions {
  mode: "stopwatch" | "countdown";
  initialMs?: number;
  onComplete?: () => void;
  onWarning?: (remainingMs: number) => void;
  warningThresholds?: number[];
}

export default function useTimer({ mode, initialMs = 0, onComplete, onWarning, warningThresholds }: UseTimerOptions) {
  const [timeMs, setTimeMs] = useState(initialMs);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onWarningRef = useRef(onWarning);
  const firedThresholdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onWarningRef.current = onWarning;
  }, [onWarning]);

  const tick = useCallback(() => {
    if (mode === "countdown") {
      setTimeMs((prev) => {
        const next = prev - 1000;
        return next <= 0 ? 0 : next;
      });
    } else {
      setTimeMs((prev) => prev + 1000);
    }
  }, [mode]);

  // Stop the interval and fire callbacks when countdown reaches zero
  useEffect(() => {
    if (mode === "countdown" && timeMs <= 0 && isRunning) {
      setIsRunning(false);
      onCompleteRef.current?.();
    }
  }, [timeMs, isRunning, mode]);

  // Fire warning callbacks when thresholds are crossed (only while running)
  // Use prevTimeMsRef to detect actual crossing (avoids spurious fire on mount/resume)
  const prevTimeMsRef = useRef(initialMs);
  useEffect(() => {
    if (!isRunning || mode !== "countdown" || !warningThresholds || !onWarningRef.current) {
      prevTimeMsRef.current = timeMs;
      return;
    }
    for (const threshold of warningThresholds) {
      // Only fire when crossing: previous was above threshold, current is at/below
      if (prevTimeMsRef.current > threshold && timeMs <= threshold && !firedThresholdsRef.current.has(threshold)) {
        firedThresholdsRef.current.add(threshold);
        onWarningRef.current(timeMs);
      }
    }
    prevTimeMsRef.current = timeMs;
  }, [timeMs, isRunning, mode, warningThresholds, initialMs]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, tick]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback((ms?: number) => {
    setIsRunning(false);
    setTimeMs(ms ?? initialMs);
    firedThresholdsRef.current = new Set();
  }, [initialMs]);

  return { timeMs, isRunning, start, pause, reset };
}
