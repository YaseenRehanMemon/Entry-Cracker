"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Play, 
  Timer, 
  Settings2, 
  X, 
  BookOpen, 
  BrainCircuit,
  ChevronRight,
  Info
} from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types";

interface SessionLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookId: string;
  chapterId: string;
  chapterName: string;
  questionCount: number;
}

const QUESTION_COUNTS = [5, 10, 20, 50, "All"];
const DIFFICULTY_OPTIONS: Array<"All" | Difficulty> = ["All", "EASY", "MEDIUM", "HARD"];

export default function SessionLauncherModal({
  isOpen,
  onClose,
  bookId,
  chapterId,
  chapterName,
  questionCount,
}: SessionLauncherModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"practice" | "test">("practice");
  const [count, setCount] = useState<number | "All">(20);
  const [difficulty, setDifficulty] = useState<"All" | Difficulty>("All");

  if (!isOpen) return null;

  const handleLaunch = () => {
    const finalCount = count === "All" ? questionCount : count;
    const search = new URLSearchParams({ count: String(finalCount) });
    if (difficulty !== "All") {
      search.set("difficulty", difficulty);
    }
    router.push(`/books/${bookId}/chapters/${chapterId}/${mode}?${search.toString()}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-8 sm:items-center sm:p-6 sm:pt-6 overflow-y-auto">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-lg bg-surface-primary rounded-2xl shadow-2xl border border-border-default overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 my-auto flex flex-col max-h-[calc(100dvh-4rem)]">
        {/* Header */}
        <div className="shrink-0 px-6 py-5 border-b border-border-default flex items-center justify-between">
          <div>
            <h3 className="text-h3 text-text-primary">Start Session</h3>
            <p className="text-body-sm text-text-tertiary mt-1 truncate max-w-[300px]">
              {chapterName}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-text-tertiary hover:text-text-primary hover:bg-surface-hover rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto flex-1">
          {/* Mode Selection */}
          <div className="space-y-3">
            <label className="text-caption font-bold uppercase tracking-wider text-text-tertiary">
              Select Mode
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setMode("practice")}
                className={cn(
                  "flex flex-col items-start p-4 rounded-xl border transition-all text-left group",
                  mode === "practice" 
                    ? "border-accent bg-accent/5 ring-1 ring-accent" 
                    : "border-border-default bg-surface-secondary hover:bg-surface-hover"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center mb-3 transition-colors",
                  mode === "practice" ? "bg-accent text-white" : "bg-surface-tertiary text-text-tertiary group-hover:bg-surface-primary"
                )}>
                  <BookOpen className="h-5 w-5" />
                </div>
                <p className="font-bold text-text-primary">Practice Mode</p>
                <p className="text-[11px] text-text-tertiary mt-1">Study at your own pace with instant hints.</p>
              </button>

              <button
                onClick={() => setMode("test")}
                className={cn(
                  "flex flex-col items-start p-4 rounded-xl border transition-all text-left group",
                  mode === "test" 
                    ? "border-amber-500 bg-amber-500/5 ring-1 ring-amber-500" 
                    : "border-border-default bg-surface-secondary hover:bg-surface-hover"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center mb-3 transition-colors",
                  mode === "test" ? "bg-amber-500 text-white" : "bg-surface-tertiary text-text-tertiary group-hover:bg-surface-primary"
                )}>
                  <Timer className="h-5 w-5" />
                </div>
                <p className="font-bold text-text-primary">Test Mode</p>
                <p className="text-[11px] text-text-tertiary mt-1">Timed simulation with scoring at the end.</p>
              </button>
            </div>
          </div>

          {/* Question Count */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-caption font-bold uppercase tracking-wider text-text-tertiary">
                Question Count
              </label>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface-tertiary text-text-tertiary border border-border-default uppercase">
                {questionCount} Available
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {QUESTION_COUNTS.map((q) => {
                const isAll = q === "All";
                const isDisabled = !isAll && (q as number) > questionCount;
                const isSelected = count === q;

                return (
                  <button
                    key={q}
                    disabled={isDisabled}
                    onClick={() => setCount(q as number | "All")}
                    className={cn(
                      "px-4 py-2 rounded-lg border text-sm font-semibold transition-all",
                      isSelected 
                        ? "bg-text-primary text-surface-primary border-text-primary shadow-sm" 
                        : "bg-surface-secondary border-border-default text-text-secondary hover:border-text-tertiary",
                      isDisabled && "opacity-30 cursor-not-allowed grayscale"
                    )}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-caption font-bold uppercase tracking-wider text-text-tertiary">
              Difficulty
            </label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTY_OPTIONS.map((option) => {
                const isSelected = difficulty === option;
                return (
                  <button
                    key={option}
                    onClick={() => setDifficulty(option)}
                    className={cn(
                      "px-4 py-2 rounded-lg border text-sm font-semibold transition-all",
                      isSelected
                        ? "bg-text-primary text-surface-primary border-text-primary shadow-sm"
                        : "bg-surface-secondary border-border-default text-text-secondary hover:border-text-tertiary"
                    )}
                  >
                    {option === "All" ? "All Levels" : option.charAt(0) + option.slice(1).toLowerCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Info */}
          <div className="p-4 rounded-xl bg-surface-secondary/50 border border-border-default flex gap-3">
            <div className="shrink-0 w-5 h-5 rounded-full bg-surface-tertiary flex items-center justify-center mt-0.5">
              <Info className="h-3 w-3 text-text-tertiary" />
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              {mode === "practice" 
                ? "In Practice Mode, you can see explanations immediately after answering. Your progress is automatically saved so you can resume later." 
                : "In Test Mode, you won't see results until you submit. A timer will be active, and you can flag questions for review."}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 py-5 bg-surface-secondary/50 border-t border-border-default flex flex-col sm:flex-row gap-3" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
          <Button 
            variant="secondary" 
            className="flex-1 order-2 sm:order-1"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            className={cn(
              "flex-1 order-1 sm:order-2",
              mode === "test" && "bg-amber-600 hover:bg-amber-700 border-amber-600"
            )}
            onClick={handleLaunch}
          >
            Start {mode === "practice" ? "Practice" : "Test"} <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
