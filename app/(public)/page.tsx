import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import LandingNav from "@/components/layout/LandingNav";
import DemoMcq from "@/components/landing/DemoMcq";
import BookMarquee from "@/components/landing/BookMarquee";
import { Rocket, Sparkles, Users, BookOpen, Trophy, LayoutDashboard } from "lucide-react";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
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
        {/* Background Effects - Simplified */}
        <div className="absolute inset-0 bg-surface-primary" />
        
        {/* Grid Pattern - Adaptive */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23334155%22%20stroke-width%3D%220.5%22%20opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M0%200h40v40H0z%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-20 dark:opacity-30" />

        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          {/* Direct Demo Section */}
          <div className="max-w-xl mx-auto">
            <div className="flex flex-col items-center mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-tertiary border border-border-default mb-6">
                <Sparkles className="h-3 w-3 text-accent" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Interactive Practice Demo</span>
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
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6 text-text-primary">
            Ready to Start Your Journey?
          </h2>
          <p className="text-text-secondary text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of students from KIPS, STEP, and Stars Academy who are already preparing smarter.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {session ? (
              <Link
                href="/dashboard"
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-accent rounded-2xl hover:opacity-90 transition-all duration-300 shadow-md"
              >
                Go to Dashboard
                <LayoutDashboard className="h-5 w-5 ml-2 group-hover:scale-110 transition-transform" />
              </Link>
            ) : (
              <Link
                href="/register"
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-accent rounded-2xl hover:opacity-90 transition-all duration-300 shadow-md"
              >
                Get Started Free
                <Rocket className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
            <Link
              href="/library"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-text-primary bg-surface-secondary border border-border-default rounded-2xl hover:bg-surface-hover hover:border-border-strong transition-all shadow-sm"
            >
              Browse Library
            </Link>
          </div>
          {!session && (
            <p className="text-text-tertiary text-sm mt-6">
              No credit card required. First 2 chapters free.
            </p>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-surface-tertiary/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-text-primary">What Students Say</h2>
            <p className="text-text-secondary">Real results from real students</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "Entry Cracker is the best practicing app. It's far easier than carrying heavy books around, and the interface is so clean.",
                name: "Ahmed Khan",
                badge: "NUST CS 25",
                initial: "A",
                color: "bg-indigo-500",
              },
              {
                quote: "The AI explanations are a game changer. I finally understand the 'why' behind complex Physics problems. Scored 172/180!",
                name: "Fatima Ali",
                badge: "MDCAT 2025 Top Scorer",
                initial: "F",
                color: "bg-emerald-500",
              },
              {
                quote: "The mistaked book feature saved me so much time during revision. I solved 16,000+ MCQs without touching a single physical book.",
                name: "Bilal Sheikh",
                badge: "ECAT 2025 Aspirant",
                initial: "B",
                color: "bg-blue-500",
              },
            ].map((t, i) => (
              <div key={i} className="group relative">
                <div className="relative p-8 rounded-2xl bg-surface-secondary border border-border-default hover:border-border-strong transition-all h-full flex flex-col shadow-sm">
                  <p className="text-text-secondary leading-relaxed mb-8 flex-grow">&ldquo;{t.quote}&rdquo;</p>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${t.color} flex items-center justify-center text-lg font-bold text-white shadow-sm`}>
                      {t.initial}
                    </div>
                    <div>
                      <div className="text-text-primary font-semibold">{t.name}</div>
                      <div className="text-sm text-text-tertiary">{t.badge}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-border-default">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {[
              { icon: BookOpen, value: "16,000+", label: "Real MCQs", desc: "From past papers & academies" },
              { icon: Users, value: "5,000+", label: "Active Students", desc: "Preparing for entry tests" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-tertiary text-accent border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-4xl sm:text-5xl font-bold text-text-primary mb-2">{stat.value}</div>
                <div className="text-sm font-bold uppercase tracking-wider text-accent mb-1">{stat.label}</div>
                <div className="text-xs text-text-tertiary">{stat.desc}</div>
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
              {session ? (
                <>
                  <Link href="/dashboard" className="hover:text-text-primary transition-colors">Dashboard</Link>
                  <Link href="/library" className="hover:text-text-primary transition-colors">Library</Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="hover:text-text-primary transition-colors">Sign In</Link>
                  <Link href="/register" className="hover:text-text-primary transition-colors">Create Account</Link>
                </>
              )}
              <a href="mailto:support@entrycracker.com" className="hover:text-text-primary transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
