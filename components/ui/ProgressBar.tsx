import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  thin?: boolean;
  color?: "accent" | "success" | "warning" | "error";
  className?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  thin,
  color = "accent",
  className,
}: ProgressBarProps) {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div
      className={cn(
        "w-full bg-surface-tertiary rounded-full overflow-hidden",
        thin ? "h-1" : "h-2",
        className
      )}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-300 ease-out", {
          "bg-accent": color === "accent",
          "bg-success": color === "success",
          "bg-warning": color === "warning",
          "bg-error": color === "error",
        })}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
