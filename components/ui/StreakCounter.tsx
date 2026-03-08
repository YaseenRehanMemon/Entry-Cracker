"use client";

import { Flame, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakCounterProps {
  streak: number;
  todayCount: number;
  dailyGoal: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export default function StreakCounter({
  streak,
  todayCount,
  dailyGoal,
  size = "md",
  showLabel = true,
}: StreakCounterProps) {
  const progress = Math.min((todayCount / dailyGoal) * 100, 100);
  const goalReached = todayCount >= dailyGoal;

  const sizeClasses = {
    sm: "px-2 py-1",
    md: "px-3 py-2",
    lg: "px-4 py-3",
  };

  return (
    <div className={cn("inline-flex items-center gap-3", sizeClasses[size])}>
      {/* Streak */}
      <div
        className={cn(
          "flex items-center gap-1.5",
          size === "sm" ? "flex-col" : "flex-row"
        )}
      >
        <Flame
          className={cn(
            streak > 0 ? "text-orange-500" : "text-text-disabled",
            size === "sm" ? "h-4 w-4" : "h-5 w-5"
          )}
        />
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-bold text-text-primary",
              size === "sm" ? "text-xs" : "text-body-sm"
            )}
          >
            {streak}
          </span>
          {showLabel && (
            <span className="text-xs text-text-secondary">day streak</span>
          )}
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-6 bg-border-default" />

      {/* Daily Goal */}
      <div className="flex items-center gap-2">
        <Target
          className={cn(
            goalReached ? "text-success" : "text-text-secondary",
            size === "sm" ? "h-4 w-4" : "h-5 w-5"
          )}
        />
        <div className="flex flex-col">
          <span
            className={cn(
              "font-medium",
              goalReached ? "text-success" : "text-text-secondary",
              size === "sm" ? "text-xs" : "text-body-sm"
            )}
          >
            {todayCount} / {dailyGoal} MCQs
          </span>
          {showLabel && (
            <span className="text-xs text-text-secondary">today</span>
          )}
        </div>
      </div>

      {/* Progress bar (only for md and lg) */}
      {size !== "sm" && (
        <div className="w-24 h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              goalReached ? "bg-success" : "bg-accent"
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
