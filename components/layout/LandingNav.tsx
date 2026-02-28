"use client";

import { useState } from "react";
import Link from "next/link";
import { GraduationCap, Menu, X } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export default function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#111827]/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#6324eb]/20 flex items-center justify-center text-[#6324eb]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">{APP_NAME}</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
          <a href="#analytics" className="hover:text-white transition-colors">Analytics</a>
          <a href="#testimonials" className="hover:text-white transition-colors">Reviews</a>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link
            href="/register"
            className="bg-[#6324eb] hover:bg-[#501ac7] text-white px-5 py-2 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(99,36,235,0.4)] hover:shadow-[0_0_25px_rgba(99,36,235,0.6)] transition-all duration-300"
          >
            Get Started
          </Link>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-slate-800 px-6 py-4 space-y-3 bg-[#111827]/95">
          <a href="#features" onClick={() => setOpen(false)} className="block text-sm font-medium text-slate-400 hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" onClick={() => setOpen(false)} className="block text-sm font-medium text-slate-400 hover:text-white transition-colors">How it Works</a>
          <a href="#analytics" onClick={() => setOpen(false)} className="block text-sm font-medium text-slate-400 hover:text-white transition-colors">Analytics</a>
          <a href="#testimonials" onClick={() => setOpen(false)} className="block text-sm font-medium text-slate-400 hover:text-white transition-colors">Reviews</a>
        </div>
      )}
    </nav>
  );
}
