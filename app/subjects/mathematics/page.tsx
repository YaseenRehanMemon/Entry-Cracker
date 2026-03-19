import type { Metadata } from "next";
import Link from "next/link";
import { SquareFunction, Users, Trophy, ArrowRight, Brain, Target, Calculator, Sigma } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import Logo from "@/components/ui/Logo";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Mathematics MCQs for ECAT ${currentYear} | Chapter Wise | MCQ360`,
    description:
      `Practice 4,000+ Mathematics MCQs for ECAT ${currentYear}. Chapter-wise questions from KIPS, STEP, Stars & Dogar books. Calculus, Algebra, Geometry, Trigonometry with instant feedback.`,
    keywords: [
      "mathematics mcqs for ecat",
      "math mcqs for ecat",
      "chapter wise math mcqs",
      "ecat mathematics practice",
      "calculus mcqs",
      "algebra mcqs",
      `mathematics mcqs ${currentYear}`,
      "trigonometry mcqs",
      "geometry mcqs",
      "kips mathematics mcqs",
    ],
    openGraph: {
      title: `Mathematics MCQs for ECAT ${currentYear}`,
      description: `Master ECAT Mathematics with 4,000+ chapter-wise MCQs. Calculus, Algebra, Geometry & Trigonometry.`,
      url: `${baseUrl}/subjects/mathematics`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "Mathematics MCQs for ECAT - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Mathematics MCQs for ECAT ${currentYear}`,
      description: `4,000+ chapter-wise Mathematics MCQs for ECAT preparation.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/subjects/mathematics`,
    },
  };
}

const faqs = [
  {
    question: "How many Mathematics MCQs are in ECAT?",
    answer:
      "ECAT Mathematics section consists of 30 multiple-choice questions, which is 30% of the total 100 MCQs. Mathematics carries the highest weightage among all ECAT subjects, making it crucial for a good ECAT score.",
  },
  {
    question: "Which Mathematics topics are most important for ECAT?",
    answer:
      "High-yield Mathematics topics include: Functions & Limits (4-5 MCQs), Differentiation & Integration (6-8 MCQs), Trigonometry (4-5 MCQs), Algebra (5-6 MCQs), Geometry (3-4 MCQs), and Vectors (2-3 MCQs). Focus on calculus and algebra for maximum marks.",
  },
  {
    question: "Are these Mathematics MCQs from FSc textbooks?",
    answer:
      "Yes! All Mathematics MCQs are based on FSc Part 1 and Part 2 Mathematics curriculum from Punjab Textbook Board. Questions cover both 1st year (Chapters 1-14) and 2nd year (Chapters 1-9) Mathematics including all formulas and problem types.",
  },
  {
    question: "How can I improve my Mathematics problem-solving speed?",
    answer:
      "Practice formulas and shortcuts daily. Solve similar problems repeatedly to build muscle memory. Learn mental math tricks for quick calculations. Take timed chapter tests regularly. Review solution methods and identify faster approaches.",
  },
  {
    question: "What are the most challenging Mathematics chapters?",
    answer:
      "Students typically find Integration, Complex Numbers, Conic Sections, and 3D Geometry most challenging. These require extra practice and conceptual clarity. Break down complex problems into smaller steps and practice similar problems repeatedly.",
  },
  {
    question: "Can I practice Mathematics MCQs for free?",
    answer:
      "Yes! MCQ360 offers free practice with the first 2 chapters of each Mathematics book. Access hundreds of Mathematics MCQs without payment. For complete access to all 4,000+ MCQs, affordable premium plans are available.",
  },
];

const topics = [
  { name: "Calculus", chapters: "4 chapters", mcqs: "1,500+", icon: SquareFunction },
  { name: "Algebra", chapters: "5 chapters", mcqs: "1,000+", icon: Calculator },
  { name: "Geometry", chapters: "4 chapters", mcqs: "800+", icon: Target },
  { name: "Trigonometry", chapters: "3 chapters", mcqs: "700+", icon: Sigma },
];

const examLinks = [
  { name: "ECAT", href: "/ecat", mcqs: "30 MCQs in exam" },
  { name: "NUST NET", href: "/nust", mcqs: "70-80 MCQs in exam" },
  { name: "All Books", href: "/library", mcqs: "16,000+ total MCQs" },
];

export default async function MathematicsLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-600/10 border border-indigo-600/20 mb-6">
              <SquareFunction className="h-4 w-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-600">
                ECAT & NUST Mathematics
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Mathematics MCQs for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
                ECAT {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master ECAT Mathematics with{" "}
              <span className="font-bold text-text-primary">4,000+ chapter-wise MCQs</span>
              {" "}from KIPS, STEP, Stars Academy & Dogar books. Practice Calculus, Algebra,
              Geometry, and Trigonometry with instant feedback and AI explanations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-indigo-600 rounded-2xl hover:bg-indigo-700 transition-all duration-300 shadow-lg shadow-indigo-600/25"
              >
                Start Free Practice
                <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="#topics"
                className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-text-primary bg-surface-secondary border border-border-default rounded-2xl hover:bg-surface-hover transition-all"
              >
                Explore Topics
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
            {[
              { icon: SquareFunction, value: "4,000+", label: "Math MCQs", desc: "Chapter-wise practice" },
              { icon: Users, value: "1,250+", label: "Active Students", desc: "Practicing Mathematics" },
              { icon: Trophy, value: "30", label: "ECAT MCQs", desc: "30% of total marks" },
              { icon: Target, value: "23", label: "Chapters", desc: "FSc Part 1 & 2" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-indigo-600 border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-indigo-600 mb-1">
                  {stat.label}
                </div>
                <div className="text-xs text-text-tertiary">{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Topics Grid */}
      <section id="topics" className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Mathematics Topics</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Comprehensive coverage of all Mathematics chapters for ECAT and NUST NET.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {topics.map((topic) => (
              <Link
                key={topic.name}
                href="/library"
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-indigo-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-600/10"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600/10 text-indigo-600 mb-4">
                    <topic.icon className="h-6 w-6" />
                  </div>
                  <div className="text-lg font-bold text-text-primary mb-1">{topic.name}</div>
                  <div className="text-sm text-text-tertiary mb-2">{topic.chapters}</div>
                  <div className="text-lg font-bold text-indigo-600 mb-4">{topic.mcqs}</div>
                  <div className="inline-flex items-center text-sm font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                    Practice Now <ArrowRight className="h-4 w-4 ml-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Exam Links */}
      <section className="py-20 bg-surface-tertiary/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Mathematics in Entry Tests</h2>
            <p className="text-text-secondary">Practice Mathematics MCQs for your target exam</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {examLinks.map((exam) => (
              <Link
                key={exam.name}
                href={exam.href}
                className="p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-indigo-600/50 transition-all duration-300 text-center"
              >
                <div className="text-lg font-bold text-text-primary mb-2">{exam.name}</div>
                <div className="text-sm text-indigo-600 font-semibold mb-4">{exam.mcqs}</div>
                <div className="inline-flex items-center text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors">
                  Go to {exam.name} <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Mathematics MCQs FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about Mathematics preparation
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
      <section className="py-20 bg-gradient-to-br from-indigo-600/10 to-blue-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Master Mathematics?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students practicing Mathematics MCQs with MCQ360.
            Start with free chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-indigo-600 rounded-2xl hover:bg-indigo-700 transition-all duration-300 shadow-lg"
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
            name: "ECAT Mathematics Preparation Course",
            description: "Complete Mathematics preparation for ECAT with 4,000+ chapter-wise MCQs covering Calculus, Algebra, Geometry, and Trigonometry.",
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: topics.map((t) => t.name),
            educationalCredentialAwarded: "ECAT Mathematics Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT45H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
