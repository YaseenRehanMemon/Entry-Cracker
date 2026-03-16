"use client";

import { Sun, Moon, type LucideIcon } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  size?: "sm" | "md";
  variant?: "icon" | "button";
  className?: string;
}

export default function ThemeToggle({
  size = "md",
  variant = "icon",
  className,
}: ThemeToggleProps) {
  const { resolved, setTheme } = useTheme();

  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  if (variant === "button") {
    return (
      <button
        onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
        className={cn(
          "flex items-center gap-2.5 w-full h-9 px-3 rounded-md text-body font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors duration-150 cursor-pointer",
          className
        )}
      >
        {resolved === "dark" ? (
          <Sun className={iconSize} />
        ) : (
          <Moon className={iconSize} />
        )}
        {resolved === "dark" ? "Light Mode" : "Dark Mode"}
      </button>
    );
  }

  return (
    <button
      onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
      aria-label={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "h-9 w-9 flex items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover transition-colors duration-150 cursor-pointer",
        className
      )}
    >
      {resolved === "dark" ? (
        <Sun className={iconSize} />
      ) : (
        <Moon className={iconSize} />
      )}
    </button>
  );
}