"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { NAV_LINKS, APP_NAME } from "@/lib/constants";
import { useTheme } from "@/components/providers/ThemeProvider";
import { LogOut, Sun, Moon, Shield } from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { resolved, setTheme } = useTheme();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <aside className="hidden lg:flex flex-col w-60 h-screen fixed left-0 top-0 bg-surface-secondary border-r border-border-default z-30">
      {/* Logo */}
      <div className="px-5 h-14 flex items-center border-b border-border-default">
        <Link href="/dashboard" className="text-h3 text-text-primary font-bold tracking-tight">
          {APP_NAME}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 h-10 px-3 rounded-[8px] text-sm transition-colors duration-150",
                isActive
                  ? "bg-accent-subtle text-accent font-medium"
                  : "text-text-secondary hover:bg-surface-hover"
              )}
            >
              <link.icon className="h-5 w-5 shrink-0" />
              {link.label}
            </Link>
          );
        })}

        {isAdmin && (
          <>
            <div className="pt-3 pb-1 px-3">
              <span className="text-overline text-text-tertiary">Admin</span>
            </div>
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-3 h-10 px-3 rounded-[8px] text-sm transition-colors duration-150",
                pathname.startsWith("/admin")
                  ? "bg-accent-subtle text-accent font-medium"
                  : "text-text-secondary hover:bg-surface-hover"
              )}
            >
              <Shield className="h-5 w-5 shrink-0" />
              Admin Panel
            </Link>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-border-default space-y-2">
        <button
          onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
          className="flex items-center gap-3 w-full h-10 px-3 rounded-[8px] text-sm text-text-secondary hover:bg-surface-hover transition-colors cursor-pointer"
        >
          {resolved === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          {resolved === "dark" ? "Light Mode" : "Dark Mode"}
        </button>

        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-accent-subtle text-accent flex items-center justify-center text-caption font-bold">
            {session?.user?.name?.[0]?.toUpperCase() || "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">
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
  );
}
