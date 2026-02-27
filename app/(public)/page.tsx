import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import {
  ArrowRight,
  BookOpen,
  Target,
  Timer,
  BarChart3,
  Lightbulb,
  Smartphone,
  Moon,
  Monitor,
  BrainCircuit,
  GraduationCap,
  CheckCircle2,
  Play,
  Rocket,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="dark min-h-screen bg-[#0B1220] text-slate-100 overflow-x-hidden antialiased">
      {/* Navbar */}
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
          <Link
            href="/register"
            className="bg-[#6324eb] hover:bg-[#501ac7] text-white px-5 py-2 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(99,36,235,0.4)] hover:shadow-[0_0_25px_rgba(99,36,235,0.6)] transition-all duration-300"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232563eb' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] rounded-full blur-3xl pointer-events-none" style={{
          background: "radial-gradient(circle at center, rgba(99, 36, 235, 0.15) 0%, rgba(11, 18, 32, 0) 70%)",
        }} />

        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6 text-center lg:text-left">
            {/* Live badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6324eb]/10 border border-[#6324eb]/20 self-center lg:self-start w-fit">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6324eb]">New Session Live</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold leading-[1.1] tracking-tight">
              Crack Every <br />
              <span className="bg-gradient-to-br from-white to-indigo-300 bg-clip-text text-transparent">Entry Test.</span>
            </h1>

            <p className="text-lg text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Master MDCAT, ECAT, and NUST with 8,000+ real MCQs and AI-powered explanations. The smartest way to prepare for your future.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mt-4">
              <Link
                href="/register"
                className="flex items-center gap-2 bg-[#6324eb] hover:bg-[#501ac7] text-white px-8 py-3.5 rounded-full text-base font-bold shadow-[0_0_20px_rgba(99,36,235,0.4)] transition-all duration-300 hover:scale-105"
              >
                Start Free Trial
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/library"
                className="flex items-center gap-2 px-8 py-3.5 rounded-full text-base font-semibold text-slate-300 border border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 transition-all"
              >
                <Play className="h-4 w-4" />
                See Demo
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center justify-center lg:justify-start gap-4 mt-8 pt-8 border-t border-slate-800/50">
              <div className="flex -space-x-3">
                {["A", "F", "B"].map((initial, i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full border-2 border-[#0B1220] bg-slate-700 flex items-center justify-center text-sm font-bold text-white"
                  >
                    {initial}
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-[#0B1220] bg-slate-700 flex items-center justify-center text-xs font-bold text-white">+2k</div>
              </div>
              <div className="text-sm text-slate-400">
                <span className="text-white font-bold block">Trusted by toppers</span>
                from KIPS, STEP &amp; Stars
              </div>
            </div>
          </div>

          {/* Hero UI Mockup */}
          <div className="relative flex items-center justify-center">
            <div className="relative w-full max-w-lg bg-[#111827]/70 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-white/[0.08]">
              {/* Fake UI Header */}
              <div className="flex items-center justify-between mb-6 border-b border-slate-700/50 pb-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded">Physics</span>
                  <span className="text-sm font-semibold text-white">Chapter 4: Motion &amp; Force</span>
                </div>
                <div className="text-xs font-mono text-[#6324eb] bg-[#6324eb]/10 px-2 py-1 rounded border border-[#6324eb]/20">00:45</div>
              </div>

              {/* Question */}
              <div className="space-y-4 mb-8">
                <p className="text-lg text-slate-200 font-medium">
                  A projectile is thrown at an angle of 30° with the horizontal having kinetic energy K. What is its kinetic energy at the highest point?
                </p>
                <div className="space-y-2">
                  <div className="p-3 rounded-lg border border-slate-700 flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border border-slate-600 shrink-0" />
                    <span className="text-slate-300">K/2</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#6324eb]/20 border border-[#6324eb] text-white flex items-center gap-3 shadow-[0_0_10px_rgba(99,36,235,0.2)]">
                    <div className="w-5 h-5 rounded-full border-[5px] border-[#6324eb] bg-white shrink-0" />
                    <span className="font-semibold">3K/4</span>
                    <CheckCircle2 className="h-5 w-5 text-[#6324eb] ml-auto" />
                  </div>
                  <div className="p-3 rounded-lg border border-slate-700 flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border border-slate-600 shrink-0" />
                    <span className="text-slate-300">K/4</span>
                  </div>
                </div>
              </div>

              {/* Floating Badge */}
              <div className="absolute -right-4 sm:-right-8 top-20 bg-[#111827] p-3 rounded-xl border border-slate-700 shadow-xl flex items-center gap-3 animate-bounce" style={{ animationDuration: "3s" }}>
                <div className="bg-green-500/20 p-2 rounded-lg text-green-400">
                  <BrainCircuit className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">AI Analysis</div>
                  <div className="text-sm font-bold text-white">Concept Clear!</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-slate-800 bg-[#0B1220]/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { num: "8k+", label: "Real MCQs" },
              { num: "4", label: "Major Subjects" },
              { num: "Top 10", label: "Universities" },
              { num: "98%", label: "Pass Rate" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-white mb-2">{s.num}</div>
                <div className="text-slate-400 font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How {APP_NAME} Works</h2>
            <p className="text-slate-400">Your path to admission is simple. We&apos;ve streamlined the process to help you focus on what matters: learning.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: BookOpen, color: "text-blue-400", bg: "bg-blue-500/10", title: "1. Choose Your Book", desc: "Select from Physics, Chemistry, Biology, or Math specifically curated for your target university." },
              { icon: Target, color: "text-purple-400", bg: "bg-purple-500/10", title: "2. Practice Chapter-wise", desc: "Master concepts one chapter at a time with instant feedback and detailed explanations." },
              { icon: Timer, color: "text-green-400", bg: "bg-green-500/10", title: "3. Simulate Real Test", desc: "Take full-length mock exams with a timer that mimics the actual exam interface." },
            ].map((step) => (
              <div key={step.title} className="group relative p-8 rounded-2xl bg-[#111827] border border-slate-800 hover:shadow-[0_0_20px_rgba(99,36,235,0.15)] hover:border-[rgba(99,36,235,0.3)] hover:-translate-y-0.5 transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl ${step.bg} flex items-center justify-center ${step.color} mb-6 group-hover:scale-110 transition-transform`}>
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-white">{step.title}</h3>
                <p className="text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-[#1e293b]/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Top Students Choose Us</h2>
            <p className="text-slate-400 max-w-2xl">Built for high-performance students who demand results, not just practice.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Monitor, title: "Real Exam Simulation", desc: "Experience the exact interface used in NUST and MDCAT exams to reduce test-day anxiety." },
              { icon: BrainCircuit, title: "Weak Area Detection", desc: "Our AI identifies your weak topics automatically and suggests targeted practice questions." },
              { icon: BarChart3, title: "Performance Analytics", desc: "Track your progress with detailed charts comparing you against thousands of other students." },
              { icon: Lightbulb, title: "Detailed Explanations", desc: "Don't just know the answer, understand the 'why' with comprehensive step-by-step solutions." },
              { icon: Smartphone, title: "Mobile Friendly", desc: "Practice anywhere, anytime on any device. Your progress syncs automatically." },
              { icon: Moon, title: "Dark Mode", desc: "Easy on the eyes for late-night study sessions. Designed for long-duration focus." },
            ].map((f) => (
              <div key={f.title} className="p-6 rounded-xl bg-[#111827] border border-slate-800 hover:border-[#6324eb]/50 transition-colors">
                <div className="text-[#6324eb] mb-4">
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Analytics Preview */}
      <section id="analytics" className="py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Visualize Your Progress</h2>
              <p className="text-slate-400 text-lg mb-8">
                Stop guessing your preparation level. Our dashboard gives you a surgical view of your strengths and weaknesses.
              </p>
              <ul className="space-y-4">
                {[
                  "Subject-wise breakdown",
                  "Time management analysis",
                  "National percentile ranking",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#6324eb] shrink-0" />
                    <span className="text-slate-300">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:w-1/2 w-full">
              <div className="relative rounded-2xl border border-slate-800 bg-[#111827] p-6 shadow-2xl">
                {/* Chart Header */}
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h4 className="text-white font-bold">Weekly Performance</h4>
                    <p className="text-xs text-slate-500">Oct 12 - Oct 19</p>
                  </div>
                  <div className="bg-slate-800 px-3 py-1 rounded-lg text-xs text-white">Mock Test #4</div>
                </div>
                {/* Chart bars */}
                <div className="flex items-end justify-between h-48 gap-2 mb-6">
                  {[40, 60, 85, 55, 70, 65, 90].map((h, i) => (
                    <div
                      key={i}
                      className={`w-full rounded-t-sm ${i === 2 ? "bg-[#6324eb] shadow-[0_0_15px_rgba(99,36,235,0.5)]" : "bg-slate-800 hover:bg-slate-700 transition-colors"}`}
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                {/* Mini Stats */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800">
                  <div>
                    <div className="text-xs text-slate-500">Accuracy</div>
                    <div className="text-lg font-bold text-green-400">92%</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Avg Time</div>
                    <div className="text-lg font-bold text-white">45s</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Percentile</div>
                    <div className="text-lg font-bold text-[#6324eb]">98th</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-[#1e293b]/20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-center text-3xl font-bold mb-12">Success Stories</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "EntryCracker was the only resource I used for NUST NET. The mock tests are actually harder than the real exam, which made the actual day feel easy.",
                name: "Ahmed Khan",
                badge: "NUST BS CS '27",
                initial: "A",
              },
              {
                quote: "The analytics helped me realize I was wasting too much time on Chemistry calculations. Fixed it in two weeks and improved my score by 40 marks.",
                name: "Fatima Ali",
                badge: "MDCAT 192/200",
                initial: "F",
              },
              {
                quote: "Worth every penny. The interface is exactly like the computer-based tests at UET and PIEAS. No surprises on exam day.",
                name: "Bilal Sheikh",
                badge: "UET Lahore '26",
                initial: "B",
              },
            ].map((t) => (
              <div key={t.name} className="p-6 rounded-xl bg-[#111827] border border-slate-800 flex flex-col justify-between">
                <p className="text-slate-300 italic mb-6">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-white">
                    {t.initial}
                  </div>
                  <div>
                    <div className="text-white font-bold text-sm">{t.name}</div>
                    <div className="text-[#6324eb] text-xs">{t.badge}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#6324eb]/5" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[#6324eb]/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
            Your Selection <br /> Starts Here.
          </h2>
          <p className="text-xl text-slate-400 mb-10">Join thousands of students securing their future with {APP_NAME}.</p>
          <Link
            href="/register"
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-[#6324eb] rounded-full hover:bg-[#501ac7] hover:scale-105 shadow-[0_0_40px_rgba(99,36,235,0.5)]"
          >
            Create Free Account
            <Rocket className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="mt-4 text-sm text-slate-500">No credit card required for trial.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#0B1220] pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-4 text-white">
                <GraduationCap className="h-5 w-5" />
                <span className="text-xl font-bold">{APP_NAME}</span>
              </div>
              <p className="text-slate-400 text-sm max-w-xs">
                Empowering Pakistani students to achieve their dreams through smarter, data-driven exam preparation.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/register" className="hover:text-[#6324eb] transition-colors">Get Started</Link></li>
                <li><Link href="/library" className="hover:text-[#6324eb] transition-colors">Library</Link></li>
                <li><Link href="/login" className="hover:text-[#6324eb] transition-colors">Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#features" className="hover:text-[#6324eb] transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-[#6324eb] transition-colors">How it Works</a></li>
                <li><a href="#testimonials" className="hover:text-[#6324eb] transition-colors">Reviews</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-[#6324eb] transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-[#6324eb] transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-[#6324eb] transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800 text-center">
            <p className="text-slate-500 text-sm">&copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
