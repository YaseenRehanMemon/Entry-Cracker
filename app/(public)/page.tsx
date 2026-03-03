import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import LandingNav from "@/components/layout/LandingNav";
import DemoMcq from "@/components/landing/DemoMcq";
import { ArrowRight, Rocket, CheckCircle2 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="dark min-h-screen bg-[#0B1220] text-slate-100 antialiased font-sans">
      <LandingNav />

      {/* Hero: Minimalist & Direct */}
      <section className="relative pt-12 sm:pt-16 pb-20 sm:pb-24 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] sm:w-[600px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10 flex flex-col items-center">
          <div className="text-center max-w-2xl mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-indigo-400 leading-none">Entry Test Prep Made Easy</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-4 sm:mb-6 leading-[1.1]">
              Stop Squinting at <br />
              <span className="bg-gradient-to-r from-indigo-400 to-indigo-100 bg-clip-text text-transparent">Blurry PDFs.</span>
            </h1>
            
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed px-2">
              The smartest way to prepare for MDCAT, ECAT, and NUST. Crystal clear math, 8,000+ real MCQs, and 24/7 AI-powered explanations.
            </p>
          </div>

          {/* Interactive Demo MCQ: The main focus */}
          <div className="w-full flex justify-center mb-12 sm:mb-16">
            <DemoMcq />
          </div>

          {/* Large CTA */}
          <div className="flex flex-col items-center gap-4 w-full">
            <Link
              href="/register"
              className="group relative inline-flex items-center justify-center px-8 sm:px-10 py-4 sm:py-5 text-lg sm:text-xl font-bold text-white transition-all duration-300 bg-indigo-600 rounded-full hover:bg-indigo-700 hover:scale-105 shadow-[0_0_30px_rgba(99,36,235,0.4)] w-[90%] sm:w-auto"
            >
              Start Full Practice Now
              <Rocket className="h-5 w-5 ml-3 group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="text-slate-500 text-xs sm:text-sm text-center">Join 2,000+ students from KIPS, STEP, and Stars Academy.</p>
          </div>
        </div>
      </section>

      {/* Success Stories: Minimalist Reviews */}
      <section className="py-20 bg-[#111827]/30 border-y border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-center text-3xl font-bold mb-12">Trusted by Future Doctors & Engineers</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "No more blurry PDF screenshots. The math formulas are perfect, and the AI explanation is like having a private tutor 24/7.",
                name: "Ahmed Khan",
                badge: "NUST BS CS '27",
                initial: "A",
              },
              {
                quote: "The interface is exactly like the real MDCAT exam. It helped me build speed and accuracy without wasting time on hard-copy books.",
                name: "Fatima Ali",
                badge: "MDCAT 192/200",
                initial: "F",
              },
              {
                quote: "The 'Mistake Book' feature is a game-changer. I reviewed all my wrong questions in 30 minutes before the actual ECAT exam.",
                name: "Bilal Sheikh",
                badge: "UET Lahore '26",
                initial: "B",
              },
            ].map((t) => (
              <div key={t.name} className="p-8 rounded-2xl bg-[#0B1220] border border-slate-800 hover:border-indigo-500/30 transition-all group">
                <p className="text-slate-300 italic mb-8 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-lg font-bold text-white group-hover:bg-indigo-600 transition-colors">
                    {t.initial}
                  </div>
                  <div>
                    <div className="text-white font-bold">{t.name}</div>
                    <div className="text-indigo-400 text-xs font-semibold uppercase tracking-wider">{t.badge}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-12 bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} {APP_NAME}. Built for the students of Pakistan.
          </div>
          <div className="flex gap-8 text-sm font-medium text-slate-500">
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-white transition-colors">Create Account</Link>
            <a href="mailto:support@entrycracker.com" className="hover:text-white transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
