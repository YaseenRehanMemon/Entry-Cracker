import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: "accent" | "success" | "warning" | "error";
  className?: string;
  "aria-label"?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  color = "accent",
  className,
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
        "w-full h-2 bg-slate-800/50 rounded-full overflow-hidden p-0.5 border border-slate-700/30",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500 ease-out relative",
          {
            "bg-gradient-to-r from-indigo-500 to-purple-500 shadow-[0_0_10px_rgba(99,102,241,0.3)]": color === "accent",
            "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]": color === "success",
            "bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]": color === "warning",
            "bg-gradient-to-r from-rose-500 to-red-600 shadow-[0_0_10px_rgba(239,68,68,0.3)]": color === "error",
          }
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
