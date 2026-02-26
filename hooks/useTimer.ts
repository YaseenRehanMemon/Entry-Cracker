"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseTimerOptions {
  mode: "stopwatch" | "countdown";
  initialMs?: number;
  onComplete?: () => void;
}

export default function useTimer({ mode, initialMs = 0, onComplete }: UseTimerOptions) {
  const [timeMs, setTimeMs] = useState(initialMs);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const tick = useCallback(() => {
    setTimeMs((prev) => {
      if (mode === "countdown") {
        const next = prev - 100;
        if (next <= 0) {
          setIsRunning(false);
          onCompleteRef.current?.();
          return 0;
        }
        return next;
      }
      return prev + 100;
    });
  }, [mode]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 100);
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
  }, [initialMs]);

  return { timeMs, isRunning, start, pause, reset };
}
