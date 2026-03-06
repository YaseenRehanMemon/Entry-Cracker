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
        finalState === "correct" && "bg-success/25 border-success/60 text-success shadow-[0_0_20px_rgba(16,185,129,0.15)]",
        finalState === "wrong" && "bg-error/25 border-error/60 text-error shadow-[0_0_20px_rgba(239,68,68,0.15)]",
        finalState === "disabled" && "opacity-40 border-border-default grayscale-[0.4]",
      )}
    >
      {/* Thicker 10px Vertical Accent Indicator */}
      {(finalState === "correct" || finalState === "wrong" || finalState === "selected") && (
        <div 
          className={cn(
            "absolute inset-y-0 left-0 w-[10px]",
            finalState === "correct" && "bg-success",
            finalState === "wrong" && "bg-error",
            finalState === "selected" && "bg-accent"
          )}
        />
      )}

      <div
        className={cn(
          "shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black border transition-all duration-300 ml-1.5",
          {
            "border-border-strong text-text-tertiary bg-surface-tertiary group-hover:border-indigo-500/40 group-hover:text-indigo-400":
              finalState === "default" || finalState === "disabled",
            "border-accent text-accent bg-accent-subtle/50":
              finalState === "selected",
            "border-success/40 text-success bg-success/25":
              finalState === "correct",
            "border-error/40 text-error bg-error/25":
              finalState === "wrong",
          }
        )}
      >
        {optionKey}
      </div>
      <div className={cn(
        "text-body-lg leading-relaxed flex-1 mt-0.5 transition-colors duration-250",
        finalState === "correct" ? "text-success font-black" : 
        finalState === "wrong" ? "text-error font-black" : 
        "text-text-primary"
      )}>
        <MathText text={text} />
      </div>

      {/* Result Icons on Right */}
      {isRevealed && (
        <div className="shrink-0 mt-1 ml-2">
          {finalState === "correct" ? (
            <CheckCircle2 className="h-6 w-6 text-success animate-scale-in" strokeWidth={3} />
          ) : (
            <XCircle className="h-6 w-6 text-error animate-scale-in" strokeWidth={3} />
          )}
        </div>
      )}
    </button>
  );
}
