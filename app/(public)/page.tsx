import Link from "next/link";
import { APP_NAME, APP_TAGLINE, SUBJECT_COLORS } from "@/lib/constants";
import { ArrowRight, BookOpen, Target, Clock, FlaskConical, Brain, BarChart3 } from "lucide-react";

export default function LandingPage() {
  const subjects = [
    { name: "Biology", color: SUBJECT_COLORS.Biology, icon: Brain },
    { name: "Chemistry", color: SUBJECT_COLORS.Chemistry, icon: FlaskConical },
    { name: "Physics", color: SUBJECT_COLORS.Physics, icon: Target },
    { name: "English", color: SUBJECT_COLORS.English, icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-surface-primary">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface-primary border-b border-border-default">
        <div className="max-w-[960px] mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <span className="text-body font-semibold tracking-tight text-text-primary">{APP_NAME}</span>
            <nav className="hidden md:flex items-center gap-5">
              <Link href="#features" className="text-body-sm text-text-secondary hover:text-text-primary transition-colors">Features</Link>
              <Link href="#subjects" className="text-body-sm text-text-secondary hover:text-text-primary transition-colors">Subjects</Link>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="h-9 px-4 inline-flex items-center text-body-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="h-9 px-4 inline-flex items-center text-body-sm font-medium bg-accent text-white rounded-md hover:bg-accent-hover transition-colors duration-150"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-[960px] mx-auto px-5 pt-20 pb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-semibold leading-[1.1] max-w-3xl mx-auto text-text-primary mb-5 tracking-tight">
          Master Your Entry Test Preparation
        </h1>
        <p className="text-body text-text-secondary max-w-lg mx-auto mb-8">
          Practice 8,000+ MCQs from top books with instant feedback, detailed
          explanations, and real exam simulation for MDCAT, ECAT, NUST &amp; NUMS.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/register"
            className="h-10 px-6 inline-flex items-center gap-2 text-body-sm font-medium bg-accent text-white rounded-md hover:bg-accent-hover transition-colors duration-150"
          >
            Get Started Free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/library"
            className="h-10 px-6 inline-flex items-center text-body-sm font-medium text-text-primary border border-border-strong rounded-md hover:bg-surface-hover transition-colors duration-150"
          >
            Browse Library
          </Link>
        </div>
      </section>

      {/* Stats Row */}
      <section className="max-w-[960px] mx-auto px-5 pb-16">
        <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
          {[
            { num: "8,000+", label: "MCQs Available" },
            { num: "4", label: "Subjects Covered" },
            { num: "2", label: "Programs" },
          ].map((s) => (
            <div key={s.label} className="text-center p-4 rounded-md bg-surface-tertiary">
              <p className="text-h3 text-text-primary">{s.num}</p>
              <p className="text-caption text-text-secondary mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Subject Cards */}
      <section id="subjects" className="max-w-[960px] mx-auto px-5 pb-16">
        <h2 className="text-h1 text-text-primary text-center mb-2">Explore Subjects</h2>
        <p className="text-body-sm text-text-secondary text-center mb-8">Comprehensive coverage across all entry test subjects</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {subjects.map((s) => (
            <div
              key={s.name}
              className="p-4 rounded-md bg-surface-secondary border border-border-default text-center hover:bg-surface-hover hover:border-border-strong transition-colors duration-150"
            >
              <div
                className="w-10 h-10 rounded-md flex items-center justify-center mx-auto mb-2"
                style={{ backgroundColor: `${s.color}18`, color: s.color }}
              >
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="text-body font-medium text-text-primary">{s.name}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-surface-tertiary border-y border-border-default py-16">
        <div className="max-w-[960px] mx-auto px-5">
          <h2 className="text-h1 text-text-primary text-center mb-2">Built for Success</h2>
          <p className="text-body-sm text-text-secondary text-center mb-10">Everything you need to ace your entry test</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BookOpen,
                title: "Topic Tests",
                desc: "Practice chapter-wise MCQs with instant feedback and detailed explanations after every question.",
              },
              {
                icon: Clock,
                title: "Time Management",
                desc: "Simulate real exam conditions with timed tests. Track your speed and build confidence under pressure.",
              },
              {
                icon: BarChart3,
                title: "Smart Analytics",
                desc: "Identify weak areas, track accuracy by subject and difficulty, and focus your preparation where it matters.",
              },
            ].map((f) => (
              <div key={f.title} className="text-center p-5 rounded-md bg-surface-secondary border border-border-default">
                <div className="w-10 h-10 rounded-md bg-accent-subtle flex items-center justify-center mx-auto mb-3">
                  <f.icon className="h-5 w-5 text-accent" />
                </div>
                <h3 className="text-body font-semibold text-text-primary mb-1.5">{f.title}</h3>
                <p className="text-body-sm text-text-secondary leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface-secondary border-t border-border-default py-14">
        <div className="max-w-[960px] mx-auto px-5 text-center">
          <h2 className="text-h1 text-text-primary mb-3">Ready to start preparing?</h2>
          <p className="text-body-sm text-text-secondary mb-6 max-w-md mx-auto">
            Join thousands of Pakistani students using {APP_NAME} to crack their entry tests.
          </p>
          <Link
            href="/register"
            className="h-10 px-6 inline-flex items-center gap-2 text-body-sm font-medium bg-accent text-white rounded-md hover:bg-accent-hover transition-colors duration-150"
          >
            Get Started Free <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-10 text-text-tertiary text-caption">
            {APP_NAME} &middot; Built for Pakistani students
          </p>
        </div>
      </footer>
    </div>
  );
}
