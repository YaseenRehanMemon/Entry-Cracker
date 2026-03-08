"use client";

import { useTheme } from "@/components/providers/ThemeProvider";
import { APP_NAME } from "@/lib/constants";
import { Sun, Moon, Menu } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";

interface TopbarProps {
  breadcrumb?: string;
  onMenuClick?: () => void;
}

export default function Topbar({ breadcrumb, onMenuClick }: TopbarProps) {
  const { resolved, setTheme } = useTheme();
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-20 h-14 bg-surface-primary border-b border-border-default flex items-center px-5 lg:px-8">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="h-9 w-9 flex items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover transition-colors duration-150 cursor-pointer mr-2"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1 min-w-0">
        {breadcrumb ? (
          <span className="text-body-sm text-text-secondary truncate">{breadcrumb}</span>
        ) : (
          <Link href={session ? "/dashboard" : "/"} className="text-h3 font-bold text-text-primary">
            {APP_NAME}
          </Link>
        )}
      </div>

      <button
        onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
        aria-label={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        className="h-9 w-9 flex items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
      >
        {resolved === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>
    </header>
  );
}
