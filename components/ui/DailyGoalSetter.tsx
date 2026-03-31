"use client";

import { useState } from "react";
import { Target, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface DailyGoalSetterProps {
  currentGoal: number;
  onSuccess?: () => void;
}

const GOAL_OPTIONS = [10, 20, 30, 50, 100];

export default function DailyGoalSetter({
  currentGoal,
  onSuccess,
}: DailyGoalSetterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<number | null>(null);

  const updateGoal = async (goal: number) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/streaks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyGoal: goal }),
      });

      if (res.ok) {
        setIsOpen(false);
        onSuccess?.();
      }
    } catch (error) {
      console.error("Failed to update daily goal:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="text-text-secondary"
      >
        <Target className="h-4 w-4" />
        <span className="hidden sm:inline">Set Goal</span>
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 pt-8 sm:items-center sm:pt-4 overflow-y-auto">
          <div className="bg-surface-primary rounded-lg border border-border-default p-6 max-w-sm w-full my-auto max-h-[calc(100dvh-4rem)] flex flex-col">
            <div className="shrink-0 flex items-center justify-between mb-4">
              <h2 className="text-h3 text-text-primary">Set Daily Goal</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-text-secondary"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-body-sm text-text-secondary mb-4">
              How many questions do you want to solve daily?
            </p>

            <div className="space-y-2 mb-6 overflow-y-auto flex-1">
              {GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  onClick={() => setSelectedGoal(goal)}
                  className={cn(
                    "w-full px-4 py-3 rounded-md border transition-colors text-body font-medium",
                    selectedGoal === goal
                      ? "bg-accent text-white border-accent"
                      : "bg-surface-secondary text-text-primary border-border-default hover:border-border-strong"
                  )}
                >
                  {goal} questions/day
                </button>
              ))}
            </div>

            <div className="shrink-0 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={() => selectedGoal && updateGoal(selectedGoal)}
                disabled={!selectedGoal || isLoading}
                loading={isLoading}
              >
                Save
              </Button>
            </div>

            {currentGoal && (
              <p className="text-caption text-text-tertiary mt-4 text-center">
                Current goal: {currentGoal} questions/day
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
