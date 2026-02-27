import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: "accent" | "success" | "warning" | "error";
  className?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  color = "accent",
  className,
}: ProgressBarProps) {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div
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
          }
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
