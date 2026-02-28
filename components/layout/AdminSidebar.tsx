"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ADMIN_NAV_LINKS, APP_NAME } from "@/lib/constants";
import { ArrowLeft, X } from "lucide-react";
import useFocusTrap from "@/hooks/useFocusTrap";

interface AdminSidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({ open = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLElement>(null);
  useFocusTrap(drawerRef, open);

  const navContent = (
    <>
      <div className="h-14 px-4 flex items-center justify-between border-b border-border-default">
        <div className="flex items-center gap-2">
          <span className="text-h3 text-text-primary font-bold">{APP_NAME}</span>
          <span className="text-[11px] font-medium text-accent bg-accent-subtle px-1.5 py-0.5 rounded-md">
            Admin
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden h-9 w-9 flex items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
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
      </nav>

      <div className="px-3 py-3 border-t border-border-default">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 h-9 px-3 rounded-md text-body text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors duration-150"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
          Back to App
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile backdrop */}
      <div
        role="presentation"
        aria-hidden="true"
        className={cn(
          "lg:hidden fixed inset-0 z-40 bg-black/40 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Desktop sidebar — always visible on lg+ */}
      <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 bg-surface-secondary border-r border-border-default z-30">
        {navContent}
      </aside>

      {/* Mobile drawer — slides in from left */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
        aria-hidden={!open}
        className={cn(
          "lg:hidden fixed left-0 top-0 h-screen w-72 z-50 flex flex-col bg-surface-secondary border-r border-border-default transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {navContent}
      </aside>
    </>
  );
}
