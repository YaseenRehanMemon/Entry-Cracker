"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "icon";
  size?: "sm" | "md" | "lg";
  theme?: "auto" | "light" | "dark";
  className?: string;
  href?: string;
}

export default function Logo({ 
  variant = "full", 
  size = "md",
  theme = "auto",
  className,
  href 
}: LogoProps) {
  const sizeClasses = {
    sm: { container: "h-6", text: "text-lg", icon: "w-6 h-6 text-xs" },
    md: { container: "h-8", text: "text-xl", icon: "w-8 h-8 text-sm" },
    lg: { container: "h-10", text: "text-2xl", icon: "w-10 h-10 text-base" },
  };

  const sizes = sizeClasses[size];

  const logoContent = (
    <div className={cn("flex items-center gap-2 shrink-0", sizes.container, className)}>
      {variant === "icon" ? (
        <div className={cn(
          "relative flex items-center justify-center rounded-lg font-bold tracking-tight",
          sizes.icon,
          theme === "dark" && "bg-white text-blue-500",
          theme === "light" && "bg-[#1B2A4A] text-white",
          theme === "auto" && "bg-accent text-white dark:bg-white dark:text-blue-500"
        )}>
          <span className="relative z-10">360</span>
          <svg 
            className="absolute inset-0 w-full h-full opacity-20" 
            viewBox="0 0 32 32"
            fill="none"
          >
            <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
          </svg>
        </div>
      ) : (
        <>
          <div className={cn(
            "relative flex items-center justify-center rounded-lg font-bold",
            sizes.icon,
            theme === "dark" && "bg-white text-blue-500",
            theme === "light" && "bg-[#1B2A4A] text-white",
            theme === "auto" && "bg-accent text-white dark:bg-white dark:text-blue-500"
          )}>
            <span className="relative z-10">360</span>
            <svg 
              className="absolute inset-0 w-full h-full opacity-20" 
              viewBox="0 0 32 32"
              fill="none"
            >
              <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1" strokeDasharray="4 2" />
            </svg>
          </div>
          <div className={cn("flex items-center font-bold tracking-tight", sizes.text)}>
            <span className={cn(
              "transition-colors",
              theme === "dark" && "text-white",
              theme === "light" && "text-[#1B2A4A]",
              theme === "auto" && "text-[#1B2A4A] dark:text-white"
            )}>
              MCQ
            </span>
            <span className={cn(
              "transition-colors",
              theme === "dark" && "text-blue-400",
              theme === "light" && "text-blue-500",
              theme === "auto" && "text-blue-500 dark:text-blue-400"
            )}>
              360
            </span>
          </div>
        </>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="flex items-center shrink-0">
        {logoContent}
      </Link>
    );
  }

  return logoContent;
}