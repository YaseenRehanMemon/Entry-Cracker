import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { ArrowRight, BookOpen, Target, Timer } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface-primary/80 backdrop-blur-md border-b border-border-default">
        <div className="max-w-[1200px] mx-auto px-4 h-14 flex items-center justify-between">
          <span className="text-h3 font-bold text-text-primary">{APP_NAME}</span>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="h-9 px-4 inline-flex items-center text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="h-9 px-4 inline-flex items-center text-sm font-medium bg-accent text-text-inverse rounded-[10px] hover:bg-accent-hover transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-[1200px] mx-auto px-4 pt-20 pb-16 text-center">
        <h1 className="text-display max-w-2xl mx-auto text-text-primary mb-4">
          {APP_TAGLINE}.
        </h1>
        <p className="text-body-lg text-text-secondary max-w-xl mx-auto mb-8">
          Practice 8,000+ MCQs from top books with instant feedback, detailed
          explanations, and real exam simulation. MDCAT &middot; ECAT &middot;
          NUST &middot; NUMS
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/register"
            className="h-12 px-6 inline-flex items-center gap-2 text-base font-medium bg-accent text-text-inverse rounded-[10px] hover:bg-accent-hover transition-colors"
          >
            Start Free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/library"
            className="h-12 px-6 inline-flex items-center text-base font-medium text-accent border border-accent rounded-[10px] hover:bg-accent-subtle transition-colors"
          >
            See Books
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-[1200px] mx-auto px-4 pb-20">
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
          {[
            { icon: BookOpen, num: "8,000+", label: "MCQs" },
            { icon: Target, num: "4", label: "Subjects Covered" },
            { icon: Timer, num: "2 Modes", label: "Practice & Test" },
          ].map((s) => (
            <div
              key={s.label}
              className="text-center p-4 rounded-[12px] bg-surface-secondary border border-border-default"
            >
              <s.icon className="h-5 w-5 text-accent mx-auto mb-2" />
              <p className="text-h2 text-text-primary">{s.num}</p>
              <p className="text-caption text-text-secondary">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface-secondary border-y border-border-default py-16">
        <div className="max-w-[1200px] mx-auto px-4">
          <h2 className="text-h1 text-text-primary text-center mb-10">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {[
              { step: "1", title: "Pick a book", desc: "Choose from MDCAT, ECAT, and other entry test books." },
              { step: "2", title: "Choose chapter", desc: "Select a specific chapter to focus your preparation." },
              { step: "3", title: "Start solving", desc: "Practice with instant feedback or take a timed test." },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-10 h-10 rounded-full bg-accent-subtle text-accent flex items-center justify-center text-h3 font-bold mx-auto mb-3">
                  {item.step}
                </div>
                <h3 className="text-h3 text-text-primary mb-1">{item.title}</h3>
                <p className="text-body text-text-secondary">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-[1200px] mx-auto px-4 py-16">
        <h2 className="text-h1 text-text-primary text-center mb-8">What students get</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
          {[
            "Instant answer feedback",
            "Dual explanations for every question",
            "Real exam simulation with timer",
            "Chapter-wise performance tracking",
            "Exam history tags (appeared in MDCAT 2021)",
            "Works on phone, tablet, desktop",
          ].map((f) => (
            <div key={f} className="flex items-start gap-2 text-body text-text-secondary">
              <span className="text-success mt-0.5 shrink-0">&#10003;</span>
              {f}
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="border-t border-border-default py-12 text-center">
        <p className="text-body-sm text-text-tertiary mb-4">
          {APP_NAME} &middot; Built for Pakistani students
        </p>
        <Link
          href="/register"
          className="h-10 px-5 inline-flex items-center gap-2 text-sm font-medium bg-accent text-text-inverse rounded-[10px] hover:bg-accent-hover transition-colors"
        >
          Start Free <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
