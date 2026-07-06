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
  CreditCard,
} from "lucide-react";

export const APP_NAME = "MCQ360";
export const APP_TAGLINE = "Har Angle Se Tayyar";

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
  { label: "Purchases", href: "/admin/purchases", icon: CreditCard },
  { label: "Book Access", href: "/admin/books", icon: BookOpen },
  { label: "Book Requests", href: "/admin/book-requests", icon: ClipboardList },
  { label: "Content", href: "/admin/content", icon: FileText },
  { label: "Stats", href: "/admin/stats", icon: TrendingUp },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export const TEST_TIME_LIMIT_MS = 30 * 60 * 1000;
export const QUESTIONS_PER_TEST = 20;

export const BUNDLE_TYPES = {
  MDCAT_BUNDLE: {
    id: "MDCAT_BUNDLE",
    label: "MDCAT Bundle",
    description: "Best for MDCAT students who want all MDCAT books",
    price: 699,
    examSlug: "mdcat",
  },
  ECAT_BUNDLE: {
    id: "ECAT_BUNDLE",
    label: "ECAT Bundle",
    description: "Best for ECAT students who want all ECAT books",
    price: 649,
    examSlug: "ecat",
  },
  NET_BUNDLE: {
    id: "NET_BUNDLE",
    label: "NET Bundle",
    description: "Best for NET students who want all NET books",
    price: 549,
    examSlug: "net",
  },
  MDCAT_KIPS_MOCK_BUNDLE: {
    id: "MDCAT_KIPS_MOCK_BUNDLE",
    label: "MDCAT Ultimate Bundle",
    shortLabel: "MDCAT Bundle",
    badgeLabel: "BEST VALUE",
    description: "4 KIPS MDCAT books + 4 Grand Mock Tests — the complete MDCAT arsenal",
    price: 999,
    originalPrice: 2792,
    examSlug: "mdcat-kips-mock",
  },
  SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE: {
    id: "SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE",
    label: "Sir Zuhaib MDCAT ECAT Complete Physics Bundle",
    shortLabel: "Sir Zuhaib Physics",
    badgeLabel: "ZUHAIB PHYSICS",
    description: "Includes Sir Zuhaib Physics MCQs and notes for MDCAT and ECAT students.",
    price: 499,
    originalPrice: 799,
    examSlug: "zuhaib-physics",
  },
  FULL_ACCESS: {
    id: "FULL_ACCESS",
    label: "Full Access",
    description: "All books on the platform with the highest savings",
    price: 1199,
    examSlug: null,
  },
} as const;

export const BANK_DETAILS = {
  bankName: "JazzCash / EasyPaisa",
  accountTitle: "MCQ360",
  accountNumber: "03001234567",
};

export const WHATSAPP_NUMBER = "923058216069";
export const WHATSAPP_DISPLAY = "0305 8216069";

export const DEFAULT_ACCESS_DURATION_DAYS = 365;

export const SUBJECT_COLORS: Record<string, string> = {
  Biology: "#10B981",
  Chemistry: "#EF4444",
  Physics: "#F59E0B",
  English: "#3B82F6",
  Mathematics: "#8B5CF6",
  "Computer Science": "#06B6D4",
  Intelligence: "#EC4899",
};
