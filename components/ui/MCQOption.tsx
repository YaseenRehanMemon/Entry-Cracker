"use client";

import { cn } from "@/lib/utils";
import MathText from "./MathTextDynamic";
import { CheckCircle2, XCircle } from "lucide-react";

type OptionState = "default" | "selected" | "correct" | "wrong" | "disabled";

interface MCQOptionProps {
  optionKey: string;
  text: string;
  state: OptionState;
  showCorrect?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export default function MCQOption({
  optionKey,
  text,
  state,
  showCorrect,
  onClick,
  disabled,
}: MCQOptionProps) {
  const isRevealed = state === "correct" || state === "wrong";
  const isCorrectShown = showCorrect && state !== "wrong" && state !== "correct";
  const finalState = isCorrectShown ? "correct" : state;
  const isNeutral = finalState === "default" || finalState === "disabled";

  return (
    <button
      onClick={onClick}
      disabled={disabled || isRevealed}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border transition-all duration-200 text-left cursor-pointer",
        "disabled:cursor-default",
        isNeutral && "bg-surface-secondary/60 backdrop-blur-sm border-border-default",
        finalState === "default" && !disabled && "hover:border-border-strong hover:bg-surface-hover hover:shadow-sm",
        finalState === "selected" && "bg-accent/10 border-accent/50 shadow-sm",
        finalState === "correct" && "bg-success/10 border-success/50 shadow-sm",
        finalState === "wrong" && "bg-error/10 border-error/50 shadow-sm",
        finalState === "disabled" && "opacity-60",
      )}
    >
      {/* Option Letter Icon */}
      <div
        className={cn(
          "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-caption font-semibold transition-colors duration-200",
          {
            "bg-surface-hover text-text-secondary": isNeutral,
            "bg-accent/20 text-accent": finalState === "selected",
            "bg-success/20 text-success": finalState === "correct",
            "bg-error/20 text-error": finalState === "wrong",
          }
        )}
      >
        {optionKey}
      </div>

      {/* Text Content */}
      <div className="text-body sm:text-base leading-relaxed flex-1 text-text-primary">
        <MathText text={text} />
      </div>

      {/* Status Icon on the Right */}
      {(finalState === "correct" || finalState === "wrong") && (
        <div className={cn(
          "shrink-0 flex items-center justify-center rounded-full w-6 h-6 transition-all duration-300 animate-in zoom-in-50",
          finalState === "correct" ? "text-success" : "text-error"
        )}>
          {finalState === "correct" ? (
            <CheckCircle2 className="h-4 w-4" strokeWidth={3} />
          ) : (
            <XCircle className="h-4 w-4" strokeWidth={3} />
          )}
        </div>
      )}
    </button>
  );
}
