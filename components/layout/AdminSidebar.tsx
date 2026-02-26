"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ADMIN_NAV_LINKS, APP_NAME } from "@/lib/constants";
import { ArrowLeft } from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-60 h-screen fixed left-0 top-0 bg-surface-secondary border-r border-border-default z-30">
      <div className="px-5 h-14 flex items-center gap-2 border-b border-border-default">
        <span className="text-h3 text-text-primary font-bold">{APP_NAME}</span>
        <span className="text-caption text-accent bg-accent-subtle px-1.5 py-0.5 rounded-full font-semibold">
          Admin
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {ADMIN_NAV_LINKS.map((link) => {
          const isActive =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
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
      </nav>

      <div className="px-3 py-3 border-t border-border-default">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 h-10 px-3 rounded-[8px] text-sm text-text-secondary hover:bg-surface-hover transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to App
        </Link>
      </div>
    </aside>
  );
}
