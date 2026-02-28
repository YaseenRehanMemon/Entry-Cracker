"use client";

import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef, useState, useId } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: LucideIcon;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type, icon: Icon, id: propId, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const generatedId = useId();
    const inputId = propId ?? generatedId;
    const isPassword = type === "password";

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="text-caption font-medium text-text-primary block">
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
          )}
          <input
            id={inputId}
            ref={ref}
            type={isPassword && showPassword ? "text" : type}
            className={cn(
              "h-9 w-full px-3 bg-surface-primary border border-border-default rounded-md",
              "text-sm text-text-primary placeholder:text-text-tertiary",
              "focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30",
              "transition-colors duration-150",
              error && "border-error focus:border-error focus:ring-error/30",
              Icon && "pl-9",
              isPassword && "pr-9",
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && <p className="text-caption text-error mt-1">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
