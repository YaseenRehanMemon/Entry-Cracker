import {
  LayoutDashboard,
  Library,
  BarChart3,
  Bookmark,
  ClipboardList,
  Settings,
  Users,
  BookOpen,
  FileText,
  TrendingUp,
} from "lucide-react";

export const APP_NAME = "EntryCracker";
export const APP_TAGLINE = "Crack Every Entry Test";

export const NAV_LINKS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Library", href: "/library", icon: Library },
  { label: "Mock Tests", href: "/mock-tests", icon: ClipboardList },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Saved", href: "/saved", icon: Bookmark },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const ADMIN_NAV_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Book Access", href: "/admin/books", icon: BookOpen },
  { label: "Content", href: "/admin/content", icon: FileText },
  { label: "Stats", href: "/admin/stats", icon: TrendingUp },
];

export const TEST_TIME_LIMIT_MS = 30 * 60 * 1000;
export const QUESTIONS_PER_TEST = 20;

export const SUBJECT_COLORS: Record<string, string> = {
  Biology: "#10B981",
  Chemistry: "#EF4444",
  Physics: "#F59E0B",
  English: "#3B82F6",
  Mathematics: "#8B5CF6",
  "Computer Science": "#06B6D4",
  Intelligence: "#EC4899",
};
