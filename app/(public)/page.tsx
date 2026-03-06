import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import LandingNav from "@/components/layout/LandingNav";
import DemoMcq from "@/components/landing/DemoMcq";
import BookMarquee from "@/components/landing/BookMarquee";
import { Rocket, Sparkles, Users, BookOpen, Trophy } from "lucide-react";
import { prisma } from "@/lib/db";

export default async function LandingPage() {
  // Fetch real books for the marquee
  const books = await prisma.book.findMany({
    include: {
      subject: {
        include: {
          exam: true,
        },
      },
      chapters: {
        include: {
          _count: {
            select: { questions: true },
          },
        },
      },
    },
    take: 10,
  });

  const bookData = books.map((book) => ({
    id: book.id,
    name: book.name,
    exam: book.subject.exam.name,
    mcqs: book.chapters.reduce((sum, ch) => sum + ch._count.questions, 0),
  }));

  return (
    <div className="min-h-screen bg-surface-primary text-text-primary antialiased font-sans overflow-x-hidden">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 sm:pt-28 pb-24 overflow-hidden">
        {/* Background Effects - Adaptive */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.1),transparent)] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),transparent)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/[0.03] dark:bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Grid Pattern - Adaptive */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23334155%22%20stroke-width%3D%220.5%22%20opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M0%200h40v40H0z%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-20 dark:opacity-30" />

        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          {/* Direct Demo Section */}
          <div className="max-w-xl mx-auto">
            <div className="flex flex-col items-center mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6">
                <Sparkles className="h-3 w-3 text-indigo-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">Interactive Practice Demo</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4 tracking-tight text-text-primary">
                Try a Question Now
              </h2>
            </div>
            <DemoMcq />
          </div>
        </div>
      </section>

      {/* Library Marquee using real database books */}
      <BookMarquee books={bookData} />

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-600/5 to-transparent" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6 text-text-primary">
            Ready to Start Your Journey?
          </h2>
          <p className="text-text-secondary text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of students from KIPS, STEP, and Stars Academy who are already preparing smarter.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl hover:opacity-90 transition-all duration-300 shadow-[0_0_40px_rgba(99,102,241,0.2)] dark:shadow-[0_0_40px_rgba(99,102,241,0.3)] hover:shadow-[0_0_60px_rgba(99,102,241,0.4)]"
            >
              Get Started Free
              <Rocket className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/library"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-text-primary bg-surface-secondary border border-border-default rounded-2xl hover:bg-surface-hover hover:border-border-strong transition-all shadow-sm"
            >
              Browse Library
            </Link>
          </div>
          <p className="text-text-tertiary text-sm mt-6">
            No credit card required. First 2 chapters free.
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-surface-tertiary/50 dark:bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-text-primary">What Students Say</h2>
            <p className="text-text-secondary">Real results from real students</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "The AI explanations are incredible. It's like having a tutor available 24/7. I finally understand projectile motion!",
                name: "Ahmed Khan",
                badge: "NUST BS CS '27",
                initial: "A",
                color: "from-indigo-500 to-purple-500",
              },
              {
                quote: "This app helped me score 192/200 in MDCAT. The interface is exactly like the real exam. Highly recommended!",
                name: "Fatima Ali",
                badge: "MDCAT 192/200",
                initial: "F",
                color: "from-pink-500 to-rose-500",
              },
              {
                quote: "The mistake book feature saved me. I could review all my wrong questions before the actual ECAT. Game changer.",
                name: "Bilal Sheikh",
                badge: "UET Lahore '26",
                initial: "B",
                color: "from-cyan-500 to-blue-500",
              },
            ].map((t, i) => (
              <div key={i} className="group relative">
                <div className="absolute -inset-px bg-gradient-to-b from-slate-200 to-transparent dark:from-slate-700 dark:to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur" />
                <div className="relative p-8 rounded-2xl bg-surface-secondary border border-border-default dark:bg-slate-800/50 dark:border-slate-700/50 hover:border-border-strong dark:hover:border-slate-600 transition-all h-full flex flex-col shadow-sm">
                  <p className="text-text-secondary leading-relaxed mb-8 flex-grow">&ldquo;{t.quote}&rdquo;</p>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center text-lg font-bold text-white shadow-lg`}>
                      {t.initial}
                    </div>
                    <div>
                      <div className="text-text-primary font-semibold">{t.name}</div>
                      <div className="text-sm text-indigo-600 dark:text-indigo-400">{t.badge}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 relative overflow-hidden bg-[#080C14]">
        {/* Decorative Mesh Gradient Background */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: BookOpen, value: "16,000+", label: "Real MCQs", desc: "Largest database in Pakistan", color: "from-indigo-500 to-indigo-700", accent: "indigo" },
              { icon: Users, value: "5,000+", label: "Active Students", desc: "Trust from top academies", color: "from-purple-500 to-purple-700", accent: "purple" },
              { icon: Trophy, value: "98%", label: "Success Rate", desc: "Proven track record", color: "from-emerald-500 to-emerald-700", accent: "emerald" },
            ].map((stat) => (
              <div key={stat.label} className="group relative bg-[#111827] border border-slate-800 p-10 rounded-[3rem] overflow-hidden flex flex-col items-center text-center transition-all duration-500 hover:border-indigo-500/40 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-2">
                {/* Background Glow */}
                <div className={`absolute -right-10 -bottom-10 w-32 h-32 bg-${stat.accent}-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700`}></div>
                <div className={`absolute -left-10 -top-10 w-24 h-24 bg-${stat.accent}-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>

                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} text-white flex items-center justify-center shadow-2xl shadow-black/40 mb-8 transform group-hover:rotate-6 transition-transform`}>
                  <stat.icon className="h-8 w-8" strokeWidth={2.5} />
                </div>
                
                <div className="space-y-2">
                  <p className="text-6xl font-black text-white tracking-tighter italic drop-shadow-md">
                    {stat.value}
                  </p>
                  <p className="text-sm font-black text-indigo-400 uppercase tracking-[0.3em] pl-1">
                    {stat.label}
                  </p>
                </div>
                
                <p className="mt-6 text-slate-400 font-medium leading-relaxed">
                  {stat.desc}
                </p>

                {/* Status Bar Indicator */}
                <div className="mt-8 flex gap-1.5">
                  <div className={`h-1.5 w-6 rounded-full bg-${stat.accent}-500`}></div>
                  <div className={`h-1.5 w-3 rounded-full bg-${stat.accent}-500/30`}></div>
                  <div className={`h-1.5 w-1.5 rounded-full bg-${stat.accent}-500/10`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border-default">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">EC</span>
              </div>
              <span className="text-text-tertiary text-sm">
                &copy; {new Date().getFullYear()} {APP_NAME}
              </span>
            </div>
            <div className="flex gap-6 text-sm text-text-tertiary">
              <Link href="/login" className="hover:text-text-primary transition-colors">Sign In</Link>
              <Link href="/register" className="hover:text-text-primary transition-colors">Create Account</Link>
              <a href="mailto:support@entrycracker.com" className="hover:text-text-primary transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
