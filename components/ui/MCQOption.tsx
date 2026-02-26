"use client";

import { cn } from "@/lib/utils";
import MathText from "./MathText";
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

  return (
    <button
      onClick={onClick}
      disabled={disabled || isRevealed}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 min-h-[48px] rounded-[10px] border transition-all duration-150 text-left cursor-pointer",
        "disabled:cursor-default",
        state === "default" && !disabled && "bg-option-default border-border-default hover:bg-surface-hover hover:border-border-strong",
        state === "selected" && "bg-option-selected border-option-selected-border",
        state === "correct" && "bg-option-correct border-option-correct-border",
        state === "wrong" && "bg-option-wrong border-option-wrong-border",
        state === "disabled" && "bg-option-default border-border-default opacity-50",
        showCorrect && state !== "wrong" && state !== "correct" && "bg-option-correct border-option-correct-border"
      )}
    >
      <span
        className={cn(
          "shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-caption font-semibold border",
          {
            "border-border-strong text-text-secondary bg-surface-tertiary":
              state === "default" || state === "disabled",
            "border-accent text-accent bg-accent-subtle":
              state === "selected",
            "border-option-correct-border text-white bg-success":
              state === "correct" || (showCorrect && state !== "wrong"),
            "border-option-wrong-border text-white bg-error":
              state === "wrong",
          }
        )}
      >
        {state === "correct" || (showCorrect && state !== "wrong") ? (
          <Check className="h-3.5 w-3.5" />
        ) : state === "wrong" ? (
          <X className="h-3.5 w-3.5" />
        ) : (
          optionKey
        )}
      </span>
      <span className="text-sm text-text-primary flex-1">
        <MathText text={text} />
      </span>
    </button>
  );
}
