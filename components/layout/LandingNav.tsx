"use client";

import Link from "next/link";
import { GraduationCap, Sun, Moon, LayoutDashboard, User } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useSession } from "next-auth/react";

export default function LandingNav() {
  const { resolved, setTheme } = useTheme();
  const { data: session } = useSession();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border-default/50 bg-surface-primary/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 grid grid-cols-2 md:grid-cols-3 items-center">
        {/* Left: Logo */}
        <Link href={session ? "/dashboard" : "/"} className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-text-primary font-bold text-xl tracking-tight">{APP_NAME}</span>
        </Link>

        {/* Center: Links (Desktop only) */}
        <div className="hidden md:flex items-center justify-center gap-8">
          <Link href="/library" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Library</Link>
          <Link href="/pricing" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Pricing</Link>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center justify-end gap-3 sm:gap-5">
          <button
            onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
            aria-label="Toggle theme"
          >
            {resolved === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          
          <div className="h-4 w-px bg-border-default hidden sm:block mx-1" />

          {session ? (
            <>
              <Link
                href="/dashboard"
                className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                href="/settings"
                className="flex items-center gap-2 bg-accent hover:opacity-90 text-white px-4 py-2 rounded-full text-sm font-bold shadow-md transition-all duration-300"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="hidden md:inline-flex bg-accent hover:opacity-90 text-white px-5 py-2 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(99,102,241,0.3)] transition-all duration-300"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
