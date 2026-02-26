"use client";

import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";

interface TimerProps {
  timeMs: number;
  mode?: "countdown" | "stopwatch";
  className?: string;
}

export default function Timer({ timeMs, mode = "stopwatch", className }: TimerProps) {
  const totalSeconds = Math.max(0, Math.floor(timeMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const isWarning = mode === "countdown" && totalSeconds <= 300 && totalSeconds > 60;
  const isCritical = mode === "countdown" && totalSeconds <= 60;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-h3",
        {
          "text-text-secondary": !isWarning && !isCritical,
          "text-warning": isWarning,
          "text-error animate-pulse-warning": isCritical,
        },
        className
      )}
    >
      <Clock className="h-4 w-4" />
      {formatted}
    </span>
  );
}
