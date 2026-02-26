import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "accent" | "success" | "error" | "warning" | "neutral";
  className?: string;
}

export default function Badge({ children, variant = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-caption font-semibold",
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
      {children}
    </span>
  );
}
