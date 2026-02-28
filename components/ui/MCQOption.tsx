"use client";

import { cn } from "@/lib/utils";
import MathText from "./MathTextDynamic";
import { Check, X } from "lucide-react";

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

  return (
    <button
      onClick={onClick}
      disabled={disabled || isRevealed}
      className={cn(
        "w-full flex items-center gap-3.5 px-4 py-3.5 rounded-lg border transition-colors duration-150 text-left cursor-pointer",
        "disabled:cursor-default",
        state === "default" && !disabled && "bg-[var(--color-option-default)] border-border-default hover:bg-[var(--color-option-default-hover)] hover:border-border-strong",
        state === "selected" && "bg-[var(--color-option-selected)] border-[var(--color-option-selected-border)]",
        (state === "correct" || isCorrectShown) && "bg-[var(--color-option-correct)] border-[var(--color-option-correct-border)] text-[var(--color-option-correct-border)] dark:text-white",
        state === "wrong" && "bg-[var(--color-option-wrong)] border-[var(--color-option-wrong-border)] text-[var(--color-option-wrong-border)] dark:text-white",
        state === "disabled" && "bg-[var(--color-option-default)] border-border-default opacity-50",
      )}
    >
      <span
        className={cn(
          "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-caption font-semibold border",
          {
            "border-border-strong text-text-secondary bg-surface-tertiary":
              state === "default" || state === "disabled",
            "border-[var(--color-option-selected-border)] text-[var(--color-option-selected-border)] bg-[var(--color-option-selected)]":
              state === "selected",
            "border-[color-mix(in_srgb,var(--color-option-correct-border)_40%,transparent)] text-[var(--color-option-correct-border)] bg-[color-mix(in_srgb,var(--color-option-correct-border)_10%,transparent)] dark:border-white/30 dark:text-white dark:bg-white/20":
              (state === "correct" || isCorrectShown),
            "border-[color-mix(in_srgb,var(--color-option-wrong-border)_40%,transparent)] text-[var(--color-option-wrong-border)] bg-[color-mix(in_srgb,var(--color-option-wrong-border)_10%,transparent)] dark:border-white/30 dark:text-white dark:bg-white/20":
              state === "wrong",
          }
        )}
      >
        {state === "correct" || isCorrectShown ? (
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        ) : state === "wrong" ? (
          <X className="h-3.5 w-3.5" strokeWidth={3} />
        ) : (
          optionKey
        )}
      </span>
      <span className={cn(
        "text-body flex-1",
        (state === "correct" || isCorrectShown)
          ? "text-[var(--color-option-correct-border)] dark:text-white"
          : state === "wrong"
          ? "text-[var(--color-option-wrong-border)] dark:text-white"
          : "text-text-primary"
      )}>
        <MathText text={text} />
      </span>
    </button>
  );
}
