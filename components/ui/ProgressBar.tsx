import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: "accent" | "success" | "warning" | "error";
  className?: string;
  barClassName?: string;
  "aria-label"?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  color = "accent",
  className,
  barClassName,
  "aria-label": ariaLabel,
}: ProgressBarProps) {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel ?? `${percentage}% complete`}
      className={cn(
        "w-full h-1.5 bg-surface-tertiary rounded-sm overflow-hidden",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-sm transition-all duration-300 ease-out",
          {
            "bg-accent": color === "accent",
            "bg-success": color === "success",
            "bg-warning": color === "warning",
            "bg-error": color === "error",
          },
          barClassName
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
