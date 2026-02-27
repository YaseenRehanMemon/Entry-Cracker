import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "accent" | "success" | "error" | "warning" | "neutral";
  dot?: boolean;
  className?: string;
}

export default function Badge({ children, variant = "neutral", dot, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium tracking-wide",
        {
          "bg-accent-subtle text-accent": variant === "accent",
          "bg-success-bg text-success": variant === "success",
          "bg-error-bg text-error": variant === "error",
          "bg-warning-bg text-warning": variant === "warning",
          "bg-surface-tertiary text-text-secondary": variant === "neutral",
        },
        className
      )}
    >
      {dot && (
        <span
          className={cn("w-1.5 h-1.5 rounded-full", {
            "bg-accent": variant === "accent",
            "bg-success": variant === "success",
            "bg-error": variant === "error",
            "bg-warning": variant === "warning",
            "bg-text-secondary": variant === "neutral",
          })}
        />
      )}
      {children}
    </span>
  );
}
