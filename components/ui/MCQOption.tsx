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
        "group w-full flex items-start gap-4 px-5 py-5 rounded-2xl border transition-all duration-250 text-left cursor-pointer relative overflow-hidden",
        "disabled:cursor-default",
        finalState === "default" && !disabled && "bg-surface-secondary border-border-default hover:border-indigo-500/50 hover:bg-surface-hover/30 shadow-sm",
        finalState === "selected" && "bg-accent-subtle/20 border-accent/60 shadow-[0_0_20px_rgba(99,102,241,0.08)]",
        finalState === "correct" && "bg-success/5 border-success/40 text-success shadow-[0_0_15px_rgba(16,185,129,0.05)]",
        finalState === "wrong" && "bg-error/5 border-error/40 text-error shadow-[0_0_15px_rgba(239,68,68,0.05)]",
        finalState === "disabled" && "opacity-40 border-border-default grayscale-[0.4]",
      )}
    >
      {/* Direction B: Vertical Accent Indicator */}
      {(finalState === "correct" || finalState === "wrong" || finalState === "selected") && (
        <div 
          className={cn(
            "absolute inset-y-4 left-0 w-1 rounded-full",
            finalState === "correct" && "bg-success",
            finalState === "wrong" && "bg-error",
            finalState === "selected" && "bg-accent"
          )}
        />
      )}

      <div
        className={cn(
          "shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border transition-all duration-300",
          {
            "border-border-strong text-text-tertiary bg-surface-tertiary group-hover:border-indigo-500/40 group-hover:text-indigo-400":
              finalState === "default" || finalState === "disabled",
            "border-accent text-accent bg-accent-subtle/50":
              finalState === "selected",
            "border-success/40 text-success bg-success/15":
              finalState === "correct",
            "border-error/40 text-error bg-error/15":
              finalState === "wrong",
          }
        )}
      >
        {finalState === "correct" ? (
          <CheckCircle2 className="h-4.5 w-4.5" strokeWidth={2.5} />
        ) : finalState === "wrong" ? (
          <XCircle className="h-4.5 w-4.5" strokeWidth={2.5} />
        ) : (
          optionKey
        )}
      </div>
      <div className={cn(
        "text-body-lg leading-relaxed flex-1 mt-0.5 transition-colors duration-250",
        finalState === "correct" ? "text-success font-semibold" : 
        finalState === "wrong" ? "text-error font-semibold" : 
        "text-text-primary"
      )}>
        <MathText text={text} />
      </div>
    </button>
  );
}
