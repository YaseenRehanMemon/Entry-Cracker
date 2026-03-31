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
          "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 cursor-pointer",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          {
            "bg-accent text-white hover:bg-accent-hover dark:bg-accent dark:hover:bg-accent-hover":
              variant === "primary",
            "bg-transparent text-text-primary border border-border-strong hover:bg-surface-hover":
              variant === "secondary",
            "bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text-primary":
              variant === "ghost",
            "bg-error text-white hover:bg-error/90":
              variant === "danger",
          },
          {
            "min-h-11 h-11 px-4 text-body-sm rounded-lg": size === "sm",
            "min-h-11 h-11 px-4 text-body rounded-lg": size === "md",
            "min-h-12 h-12 px-5 text-body rounded-lg": size === "lg",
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
