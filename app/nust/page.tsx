import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, Users, Trophy, Clock, CheckCircle, ArrowRight, Brain, Target } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import Logo from "@/components/ui/Logo";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `NUST NET MCQ Practice ${currentYear} | Entry Test Preparation | MCQ360`,
    description:
      `Prepare for NUST NET ${currentYear} with 10,000+ chapter-wise MCQs. Practice for Engineering, CS, Business & Medical programs with instant feedback and detailed explanations.`,
    keywords: [
      "nust net mcqs",
      "nust entry test preparation",
      "nust past papers",
      `nust net ${currentYear}`,
      "nust engineering entry test",
      "nust computer science entry test",
      "nust business administration entry test",
      "nust net preparation online",
      "chapter wise nust mcqs",
      "nust net syllabus",
    ],
    openGraph: {
      title: `NUST NET MCQ Practice ${currentYear} | Entry Test Preparation`,
      description: `Master NUST NET ${currentYear} with 10,000+ MCQs. Engineering, CS, Business & Medical programs practice.`,
      url: `${baseUrl}/nust`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "NUST NET MCQ Practice Platform - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `NUST NET MCQ Practice ${currentYear}`,
      description: `Prepare for NUST NET ${currentYear} with 10,000+ chapter-wise MCQs.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/nust`,
    },
  };
}

const faqs = [
  {
    question: `What is NUST NET ${currentYear} and who should take it?`,
    answer:
      `NUST NET (National University of Sciences and Technology Entry Test) is the entrance examination for admission to various undergraduate programs at NUST, one of Pakistan's top-ranked universities. NET ${currentYear} is required for Engineering (SEECS, SNS), Computer Science, Business Administration (NBS), Media Sciences, and other programs.`,
  },
  {
    question: "What is the NUST NET exam pattern?",
    answer:
      "NUST NET consists of 200 multiple-choice questions to be solved in 150 minutes (2.5 hours). For Engineering: Mathematics (80 MCQs), Physics (60 MCQs), Chemistry (40 MCQs), English (20 MCQs). For CS: Mathematics (70 MCQs), Physics (50 MCQs), English (20 MCQs), IQ/Computer (60 MCQs). Each correct answer carries 1 mark with NO negative marking.",
  },
  {
    question: "What is a good NUST NET score?",
    answer:
      "For top programs like Electrical Engineering and Computer Science, a score of 85%+ (170+/200) is competitive. For other engineering disciplines, 75-85% is typically sufficient. Business programs may accept 70%+. NUST merit is calculated as 75% NET + 25% Matric/FSc marks.",
  },
  {
    question: "How is NUST NET different from ECAT?",
    answer:
      "NUST NET is specific to NUST universities and includes an IQ section for CS programs. ECAT is for all Punjab engineering colleges. NET has no negative marking while ECAT has -1 negative marking. NET is generally considered more conceptual and challenging than ECAT.",
  },
  {
    question: "Are these NUST NET MCQs from past papers?",
    answer:
      "Yes! MCQ360 includes thousands of MCQs from past NUST NET papers and top preparation books. All questions are organized by subject and difficulty level, covering the complete FSc curriculum required for NUST entry test.",
  },
  {
    question: "Can I practice NUST NET MCQs for free?",
    answer:
      "Yes! MCQ360 offers free practice with the first 2 chapters of each book. You can access hundreds of NUST NET MCQs without any payment. For complete access to all 10,000+ MCQs, affordable premium plans are available.",
  },
];

const examStats = [
  { icon: GraduationCap, value: "10,000+", label: "NUST NET MCQs", desc: "From past papers & books" },
  { icon: Users, value: "1,250+", label: "Active Students", desc: "Preparing for NUST" },
  { icon: Trophy, value: "200", label: "Exam MCQs", desc: "150 minutes, No negative marking" },
  { icon: CheckCircle, value: "75%", label: "NET Weightage", desc: "In final merit calculation" },
];

const programs = [
  { name: "Engineering", subjects: "Math, Physics, Chemistry", mcqs: "6,000+", color: "from-blue-600 to-cyan-600" },
  { name: "Computer Science", subjects: "Math, Physics, CS, IQ", mcqs: "3,000+", color: "from-purple-600 to-indigo-600" },
  { name: "Business (NBS)", subjects: "Math, English, IQ", mcqs: "1,000+", color: "from-emerald-600 to-teal-600" },
];

export default async function NUSTLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/10 border border-purple-600/20 mb-6">
              <GraduationCap className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-semibold text-purple-600">
                NUST NET {currentYear} Preparation
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              NUST NET MCQ Practice{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">
                {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master NUST NET with{" "}
              <span className="font-bold text-text-primary">10,000+ chapter-wise MCQs</span>
              {" "}for Engineering, Computer Science, Business & Medical programs. Practice with
              instant feedback and detailed explanations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-purple-600 rounded-2xl hover:bg-purple-700 transition-all duration-300 shadow-lg shadow-purple-600/25"
              >
                Start Free Practice
                <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-text-primary bg-surface-secondary border border-border-default rounded-2xl hover:bg-surface-hover transition-all"
              >
                How It Works
              </Link>
            </div>
            <p className="text-sm text-text-tertiary mt-4">
              No credit card required • First 2 chapters free
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border-default bg-surface-tertiary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {examStats.map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-purple-600 border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-purple-600 mb-1">
                  {stat.label}
                </div>
                <div className="text-xs text-text-tertiary">{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">NUST Programs</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Targeted MCQ practice for all NUST undergraduate programs.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {programs.map((program) => (
              <Link
                key={program.name}
                href="/library"
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-purple-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-600/10"
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${program.color} opacity-0 group-hover:opacity-5 transition-opacity`}
                />
                <div className="relative">
                  <div className="text-4xl font-bold text-text-primary mb-2">{program.mcqs}</div>
                  <div className="text-lg font-bold text-text-primary mb-1">{program.name}</div>
                  <div className="text-sm text-text-tertiary mb-4">{program.subjects}</div>
                  <div className="inline-flex items-center text-sm font-semibold text-purple-600 group-hover:translate-x-1 transition-transform">
                    Practice Now <ArrowRight className="h-4 w-4 ml-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-surface-tertiary/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How MCQ360 Works</h2>
            <p className="text-text-secondary">Four simple steps to NUST admission</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                icon: Target,
                title: "Choose Program",
                desc: "Select Engineering, CS, Business, or Medical",
                step: "01",
              },
              {
                icon: GraduationCap,
                title: "Pick Subjects",
                desc: "Focus on relevant subjects for your program",
                step: "02",
              },
              {
                icon: Brain,
                title: "Practice MCQs",
                desc: "Solve questions with instant feedback and explanations",
                step: "03",
              },
              {
                icon: Trophy,
                title: "Track Progress",
                desc: "Monitor improvement with detailed performance analytics",
                step: "04",
              },
            ].map((item) => (
              <div key={item.title} className="relative">
                <div className="p-6 rounded-2xl bg-surface-secondary border border-border-default h-full">
                  <div className="text-5xl font-bold text-purple-600/20 mb-4">{item.step}</div>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-purple-600/10 text-purple-600 mb-4">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-text-primary mb-2">{item.title}</h3>
                  <p className="text-sm text-text-tertiary">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              NUST NET {currentYear} FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about NUST NET preparation
            </p>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="p-6 rounded-2xl bg-surface-secondary border border-border-default"
              >
                <h3 className="text-lg font-bold text-text-primary mb-3">{faq.question}</h3>
                <p className="text-text-secondary leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-600/10 to-blue-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Join NUST in {currentYear}?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students preparing for NUST admission with MCQ360.
            Start with free chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-purple-600 rounded-2xl hover:bg-purple-700 transition-all duration-300 shadow-lg"
            >
              Create Free Account
              <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/library"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-text-primary bg-surface-secondary border border-border-default rounded-2xl hover:bg-surface-hover transition-all"
            >
              Browse Free MCQs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border-default">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <Logo variant="icon" size="sm" />
              <span className="text-text-tertiary text-sm">
                &copy; {currentYear} MCQ360
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-text-tertiary justify-center">
              <Link href="/mdcat" className="hover:text-text-primary transition-colors">MDCAT</Link>
              <Link href="/ecat" className="hover:text-text-primary transition-colors">ECAT</Link>
              <Link href="/nust" className="hover:text-text-primary transition-colors">NUST</Link>
              <Link href="/nums" className="hover:text-text-primary transition-colors">NUMS</Link>
              <span className="text-border-default">•</span>
              <Link href="/subjects/biology" className="hover:text-text-primary transition-colors">Biology</Link>
              <Link href="/subjects/chemistry" className="hover:text-text-primary transition-colors">Chemistry</Link>
              <Link href="/subjects/physics" className="hover:text-text-primary transition-colors">Physics</Link>
              <Link href="/subjects/mathematics" className="hover:text-text-primary transition-colors">Mathematics</Link>
              <Link href="/subjects/english" className="hover:text-text-primary transition-colors">English</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* JSON-LD FAQ Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
              },
            })),
          }),
        }}
      />

      {/* JSON-LD Course Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Course",
            name: `NUST NET ${currentYear} Preparation Course`,
            description: `Complete NUST NET preparation with 10,000+ MCQs for Engineering, Computer Science, Business Administration, and Medical programs.`,
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: ["Mathematics", "Physics", "Chemistry", "English", "Computer Science", "Intelligence"],
            educationalCredentialAwarded: "NUST NET Preparation Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT90H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
