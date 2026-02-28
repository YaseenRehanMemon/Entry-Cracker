"use client";

import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

interface TimerProps {
  timeMs: number;
  mode?: "countdown" | "stopwatch";
  pill?: boolean;
  className?: string;
}

export default function Timer({ timeMs, mode = "stopwatch", pill, className }: TimerProps) {
  const totalSeconds = Math.max(0, Math.floor(timeMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const isWarning = mode === "countdown" && totalSeconds <= 300 && totalSeconds > 60;
  const isCritical = mode === "countdown" && totalSeconds <= 60;

  return (
    <span
      role="timer"
      aria-live="off"
      aria-label={`${mode === "countdown" ? "Time remaining" : "Elapsed time"}: ${formatted}`}
      className={cn(
        "inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums tracking-tight",
        {
          "text-text-secondary": !isWarning && !isCritical,
          "text-warning": isWarning,
          "text-error": isCritical,
        },
        pill &&
          cn(
            "px-4 py-2 rounded-md border text-body-lg",
            !isWarning && !isCritical && "bg-[var(--color-timer-bg)] border-border-default",
            isWarning && "bg-[var(--color-timer-warning-bg)] border-warning/40",
            isCritical && "bg-[var(--color-timer-critical-bg)] border-error/40 animate-pulse-glow"
          ),
        !pill && "text-body",
        className
      )}
    >
      <Clock className={cn(pill ? "h-5 w-5" : "h-4 w-4")} />
      {formatted}
    </span>
  );
}
