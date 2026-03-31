"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Library, BarChart3, Settings, ClipboardList } from "lucide-react";

const TABS = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Library", href: "/my-library", icon: Library },
  { label: "Mocks", href: "/mock-tests", icon: ClipboardList },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 min-h-14 bg-surface-secondary border-t border-border-default flex items-center justify-around px-1" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      {TABS.map((tab) => {
        const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-2 transition-colors duration-150",
              isActive ? "text-accent" : "text-text-tertiary"
            )}
          >
            <tab.icon className="h-5 w-5" />
            <span className="text-[11px] font-medium">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
