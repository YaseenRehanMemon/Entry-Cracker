"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { NAV_LINKS, APP_NAME } from "@/lib/constants";
import { useTheme } from "@/components/providers/ThemeProvider";
import useFocusTrap from "@/hooks/useFocusTrap";
import { LogOut, Sun, Moon, Shield, X, AlertTriangle } from "lucide-react";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const panelRef = useRef<HTMLElement>(null);
  useFocusTrap(panelRef, open);
  const pathname = usePathname();
  const { data: session } = useSession();
  const { resolved, setTheme } = useTheme();
  const isAdmin = session?.user?.role === "ADMIN";

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          "fixed left-0 top-0 h-screen w-72 z-50 flex flex-col bg-surface-secondary border-r border-border-default transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-border-default">
          <Link href={session ? "/dashboard" : "/"} onClick={onClose} className="text-h3 font-bold tracking-tight text-text-primary">
            {APP_NAME}
          </Link>
          <button
            onClick={onClose}
            className="h-9 w-9 flex items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover transition-colors duration-150 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2.5 h-9 px-3 rounded-md text-body font-medium transition-colors duration-150",
                  isActive
                    ? "bg-surface-tertiary text-text-primary font-semibold"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                )}
              >
                <link.icon className="h-[18px] w-[18px] shrink-0" />
                {link.label}
              </Link>
            );
          })}

          {isAdmin && (
            <>
              <div className="pt-4 pb-1 px-3">
                <span className="text-overline text-text-tertiary">Admin</span>
              </div>
              <Link
                href="/admin"
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2.5 h-9 px-3 rounded-md text-body font-medium transition-colors duration-150",
                  pathname.startsWith("/admin")
                    ? "bg-surface-tertiary text-text-primary font-semibold"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                )}
              >
                <Shield className="h-[18px] w-[18px] shrink-0" />
                Admin Panel
              </Link>
              <Link
                href="/admin/reports"
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2.5 h-9 px-3 rounded-md text-body font-medium transition-colors duration-150",
                  pathname.startsWith("/admin/reports")
                    ? "bg-surface-tertiary text-text-primary font-semibold"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                )}
              >
                <AlertTriangle className="h-[18px] w-[18px] shrink-0" />
                Reports
              </Link>
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="px-3 py-3 border-t border-border-default space-y-1">
          <button
            onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
            className="flex items-center gap-2.5 w-full h-9 px-3 rounded-md text-body font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors duration-150 cursor-pointer"
          >
            {resolved === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            {resolved === "dark" ? "Light Mode" : "Dark Mode"}
          </button>

          <div className="flex items-center gap-2.5 px-3 py-2">
            <div className="w-8 h-8 rounded-md bg-accent text-white flex items-center justify-center text-caption font-semibold">
              {session?.user?.name?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-body font-medium text-text-primary truncate">
                {session?.user?.name}
              </p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-text-tertiary hover:text-error transition-colors cursor-pointer"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
