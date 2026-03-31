"use client";

import { cn } from "@/lib/utils";
import { Flag } from "lucide-react";

interface QuestionPaletteProps {
  total: number;
  currentIndex: number;
  answered: Set<string> | Map<string, string>;
  flagged: Set<string>;
  questionIds: string[];
  onJump: (index: number) => void;
  className?: string;
}

export default function QuestionPalette({
  total,
  currentIndex,
  answered,
  flagged,
  questionIds,
  onJump,
  className,
}: QuestionPaletteProps) {
  const isAnswered = (id: string) => {
    if (answered instanceof Map) return answered.has(id) && answered.get(id) !== "";
    return answered.has(id);
  };

  return (
    <div className={cn("grid grid-cols-5 gap-2", className)}>
      {Array.from({ length: total }, (_, i) => {
        const qId = questionIds[i];
        const isCurrent = i === currentIndex;
        const hasAnswer = qId ? isAnswered(qId) : false;
        const isFlagged = qId ? flagged.has(qId) : false;

        const stateLabel = isCurrent
          ? "current"
          : hasAnswer && isFlagged
            ? "answered and flagged"
            : hasAnswer
              ? "answered"
              : isFlagged
                ? "flagged"
                : "unanswered";

        return (
          <button
            key={i}
            onClick={() => onJump(i)}
            aria-label={`Question ${i + 1}, ${stateLabel}`}
            aria-current={isCurrent ? "true" : undefined}
            className={cn(
              "relative min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg text-caption font-semibold transition-colors duration-150 cursor-pointer",
              "flex items-center justify-center hover:bg-surface-hover",
              {
                "bg-surface-tertiary text-text-tertiary": !hasAnswer && !isFlagged && !isCurrent,
                "bg-accent-subtle text-accent border border-accent/20": hasAnswer && !isCurrent,
                "border border-dashed border-warning bg-warning-bg text-warning":
                  isFlagged && !isCurrent,
                "bg-accent text-white ring-2 ring-accent/40 ring-offset-2 ring-offset-surface-primary":
                  isCurrent,
              }
            )}
          >
            {isFlagged && (
              <Flag className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 text-warning" fill="currentColor" />
            )}
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}
