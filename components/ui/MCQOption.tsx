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
        "relative overflow-hidden w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border transition-all duration-300 text-left cursor-pointer",
        "disabled:cursor-default",
        finalState === "default" && !disabled && "bg-surface-secondary border-border-default hover:border-border-strong hover:bg-surface-hover shadow-sm",
        finalState === "selected" && "bg-accent/10 border-accent/40 shadow-md",
        finalState === "correct" && "bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.1)]",
        finalState === "wrong" && "bg-rose-500/10 border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.1)]",
        finalState === "disabled" && "opacity-25 border-border-default grayscale-[0.5] scale-[0.98]",
      )}
    >
      {/* Accent Sidebar */}
      {finalState === "correct" && <div className="absolute inset-y-0 left-0 w-1.5 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />}
      {finalState === "wrong" && <div className="absolute inset-y-0 left-0 w-1.5 bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]" />}

      {/* Option Letter Icon */}
      <div
        className={cn(
          "shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300",
          {
            "border-border-strong text-text-tertiary bg-surface-tertiary":
              finalState === "default" || finalState === "disabled",
            "border-accent text-accent bg-accent/20":
              finalState === "selected",
            "border-emerald-500/30 text-emerald-500 bg-emerald-500/20":
              finalState === "correct",
            "border-rose-500/30 text-rose-500 bg-rose-500/20":
              finalState === "wrong",
          }
        )}
      >
        {optionKey}
      </div>

      {/* Text Content */}
      <div className={cn(
        "text-sm sm:text-base leading-relaxed flex-1 transition-colors duration-300",
        finalState === "correct" ? "text-emerald-500 font-bold" : 
        finalState === "wrong" ? "text-rose-500 font-bold" : 
        finalState === "disabled" ? "text-text-tertiary" :
        "text-text-primary"
      )}>
        <MathText text={text} />
      </div>

      {/* Status Icon on the Right */}
      {(finalState === "correct" || finalState === "wrong") && (
        <div className={cn(
          "shrink-0 flex items-center justify-center rounded-full w-6 h-6 border transition-all duration-500 animate-in zoom-in-50",
          finalState === "correct" ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-500" : "border-rose-500/50 bg-rose-500/10 text-rose-500"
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
