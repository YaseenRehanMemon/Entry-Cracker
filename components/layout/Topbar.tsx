"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { APP_NAME } from "@/lib/constants";
import { Sun, Moon } from "lucide-react";
import Link from "next/link";

interface TopbarProps {
  breadcrumb?: string;
}

export default function Topbar({ breadcrumb }: TopbarProps) {
  const { resolved, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 h-14 bg-surface-secondary/80 backdrop-blur-md border-b border-border-default flex items-center px-4 lg:px-6">
      <div className="flex-1 min-w-0">
        {breadcrumb ? (
          <span className="text-body-sm text-text-secondary truncate">{breadcrumb}</span>
        ) : (
          <Link href="/dashboard" className="lg:hidden text-h3 font-bold text-text-primary">
            {APP_NAME}
          </Link>
        )}
      </div>

      <button
        onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
        className="lg:hidden h-9 w-9 flex items-center justify-center rounded-[8px] text-text-secondary hover:bg-surface-hover transition-colors cursor-pointer"
      >
        {resolved === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>
    </header>
  );
}
