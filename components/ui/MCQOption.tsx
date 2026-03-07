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

  return (
    <button
      onClick={onClick}
      disabled={disabled || isRevealed}
      className={cn(
        "w-full flex items-start gap-3.5 px-4 py-4 rounded-xl border transition-all duration-200 text-left cursor-pointer",
        "disabled:cursor-default",
        finalState === "default" && !disabled && "bg-surface-secondary border-border-default hover:border-border-strong hover:bg-surface-hover",
        finalState === "selected" && "bg-accent-subtle border-accent/40 shadow-sm",
        finalState === "correct" && "bg-success/5 border-success/30 text-success",
        finalState === "wrong" && "bg-error/5 border-error/30 text-error",
        finalState === "disabled" && "opacity-40 border-border-default grayscale-[0.2]",
      )}
    >
      <div
        className={cn(
          "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border mt-0.5 transition-colors",
          {
            "border-border-strong text-text-tertiary bg-surface-tertiary":
              finalState === "default" || finalState === "disabled",
            "border-accent text-accent bg-accent-subtle":
              finalState === "selected",
            "border-success/40 text-success bg-success/10":
              finalState === "correct",
            "border-error/40 text-error bg-error/10":
              finalState === "wrong",
          }
        )}
      >
        {finalState === "correct" ? (
          <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />
        ) : finalState === "wrong" ? (
          <XCircle className="h-4 w-4" strokeWidth={2.5} />
        ) : (
          optionKey
        )}
      </div>
      <div className={cn(
        "text-body leading-relaxed flex-1 mt-0.5 transition-colors",
        finalState === "correct" ? "text-success font-medium" : 
        finalState === "wrong" ? "text-error font-medium" : 
        "text-text-primary"
      )}>
        <MathText text={text} />
      </div>
    </button>
  );
}
