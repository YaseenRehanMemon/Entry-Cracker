import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "accent" | "success" | "error" | "warning" | "neutral" | "outline" | "secondary";
  dot?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export default function Badge({ children, variant = "neutral", dot, size = "md", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase",
        size === "sm" && "px-2 py-0.5 text-[9px]",
        {
          "bg-accent/10 border border-accent/20 text-accent": variant === "accent",
          "bg-success/10 border border-success/20 text-success": variant === "success",
          "bg-error/10 border border-error/20 text-error": variant === "error",
          "bg-warning/10 border border-warning/20 text-warning": variant === "warning",
          "bg-slate-800/50 border border-slate-700/50 text-slate-400": variant === "neutral",
          "border border-slate-700 text-slate-400 bg-transparent": variant === "outline",
          "bg-slate-800 text-slate-200": variant === "secondary",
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
