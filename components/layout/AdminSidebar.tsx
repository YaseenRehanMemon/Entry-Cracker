"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ADMIN_NAV_LINKS, APP_NAME } from "@/lib/constants";
import { ArrowLeft } from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 bg-surface-secondary border-r border-border-default z-30">
      <div className="h-14 px-4 flex items-center gap-2 border-b border-border-default">
        <span className="text-h3 text-text-primary font-bold">{APP_NAME}</span>
        <span className="text-[11px] font-medium text-accent bg-accent-subtle px-1.5 py-0.5 rounded-md">
          Admin
        </span>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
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
      </nav>

      <div className="px-3 py-3 border-t border-border-default">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 h-9 px-3 rounded-md text-body text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors duration-150"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
          Back to App
        </Link>
      </div>
    </aside>
  );
}
