"use client";

import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          {
            "bg-accent text-text-inverse hover:bg-accent-hover": variant === "primary",
            "bg-transparent text-accent border border-accent hover:bg-accent-subtle": variant === "secondary",
            "bg-transparent text-text-secondary hover:bg-surface-hover": variant === "ghost",
            "bg-error text-white hover:opacity-90": variant === "danger",
          },
          {
            "h-9 px-3 text-[13px] rounded-[8px]": size === "sm",
            "h-10 px-5 text-sm rounded-[10px]": size === "md",
            "h-12 px-6 text-base rounded-[10px]": size === "lg",
          },
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
