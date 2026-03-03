"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export default function LandingNav() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#111827]/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#6324eb]/20 flex items-center justify-center text-[#6324eb]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">{APP_NAME}</span>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/login"
            className="bg-[#6324eb] md:bg-transparent text-white md:text-slate-400 md:hover:text-white px-4 py-1.5 md:px-0 md:py-0 rounded-full text-xs sm:text-sm font-bold md:font-semibold transition-all shadow-[0_0_10px_rgba(99,36,235,0.3)] md:shadow-none"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="hidden md:inline-flex bg-[#6324eb] hover:bg-[#501ac7] text-white px-5 py-2 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(99,36,235,0.4)] transition-all duration-300"
          >
            Create Account
          </Link>
        </div>
      </div>
    </nav>
  );
}
