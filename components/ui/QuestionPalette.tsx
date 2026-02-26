"use client";

import { cn } from "@/lib/utils";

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

        return (
          <button
            key={i}
            onClick={() => onJump(i)}
            className={cn(
              "w-9 h-9 rounded-[8px] text-caption font-semibold transition-all duration-150 cursor-pointer",
              "flex items-center justify-center",
              {
                "bg-surface-tertiary text-text-tertiary": !hasAnswer && !isFlagged && !isCurrent,
                "bg-accent-subtle text-accent": hasAnswer && !isCurrent,
                "border-2 border-warning border-dashed bg-warning-bg text-warning":
                  isFlagged && !isCurrent,
                "ring-2 ring-accent ring-offset-1 ring-offset-surface-primary":
                  isCurrent,
              }
            )}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}
