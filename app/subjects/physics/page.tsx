import type { Metadata } from "next";
import Link from "next/link";
import { Zap, Users, Trophy, ArrowRight, Brain, Target, Ruler, Lightbulb } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Physics MCQs for MDCAT ECAT ${currentYear} | Chapter Wise | MCQ360`,
    description:
      `Practice 6,000+ Physics MCQs for MDCAT & ECAT ${currentYear}. Chapter-wise questions from KIPS, STEP, Stars & Dogar books. Mechanics, Thermodynamics, Electromagnetism with instant feedback.`,
    keywords: [
      "physics mcqs for mdcat",
      "physics mcqs for ecat",
      "chapter wise physics mcqs",
      "mdcat physics practice",
      "ecat physics mcqs",
      "fsc physics mcqs",
      `physics mcqs ${currentYear}`,
      "mechanics physics mcqs",
      "electromagnetism mcqs",
      "kips physics mcqs",
    ],
    openGraph: {
      title: `Physics MCQs for MDCAT ECAT ${currentYear}`,
      description: `Master Physics with 6,000+ chapter-wise MCQs. Mechanics, Thermodynamics, Electromagnetism & more.`,
      url: `${baseUrl}/subjects/physics`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "Physics MCQs for MDCAT ECAT - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Physics MCQs for MDCAT ECAT ${currentYear}`,
      description: `6,000+ chapter-wise Physics MCQs for MDCAT & ECAT preparation.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/subjects/physics`,
    },
  };
}

const faqs = [
  {
    question: "How many Physics MCQs are in MDCAT and ECAT?",
    answer:
      "MDCAT Physics section has 58 multiple-choice questions (28% of total). ECAT Physics also has 30 MCQs (30% of total). Physics requires strong conceptual understanding and numerical problem-solving skills for both exams.",
  },
  {
    question: "Which Physics topics are most important for MDCAT?",
    answer:
      "High-yield Physics topics include: Mechanics (10-12 MCQs), Waves & Oscillations (6-8 MCQs), Thermodynamics (6-8 MCQs), Electromagnetism (12-15 MCQs), Modern Physics (8-10 MCQs), and Electronics (6-8 MCQs). Focus on numerical problems and formula application.",
  },
  {
    question: "Are these Physics MCQs from FSc textbooks?",
    answer:
      "Yes! All Physics MCQs are based on FSc Part 1 and Part 2 Physics curriculum from Punjab Textbook Board. Questions cover both 1st year (Chapters 1-11) and 2nd year (Chapters 12-21) Physics including all numerical problems and concepts.",
  },
  {
    question: "How can I improve my Physics numerical solving speed?",
    answer:
      "Practice formula-based problems daily. Memorize all important formulas and units. Learn shortcuts and approximation techniques. Solve timed chapter tests regularly. Review solution methods for every problem. Focus on understanding concepts behind formulas.",
  },
  {
    question: "What are the most challenging Physics chapters?",
    answer:
      "Students typically find Rotational Motion, Electrostatics, Electromagnetic Induction, AC Circuits, and Modern Physics most challenging. These require extra practice. Break down complex problems into smaller steps and practice similar problems repeatedly.",
  },
  {
    question: "Can I practice Physics MCQs for free?",
    answer:
      "Yes! MCQ360 offers free practice through selected Physics demo chapters. Access hundreds of Physics MCQs without payment. For complete access to all 6,000+ MCQs, affordable premium plans are available.",
  },
];

const topics = [
  { name: "Mechanics", chapters: "5 chapters", mcqs: "1,800+", icon: Ruler },
  { name: "Thermodynamics", chapters: "3 chapters", mcqs: "1,000+", icon: Zap },
  { name: "Electromagnetism", chapters: "6 chapters", mcqs: "2,000+", icon: Lightbulb },
  { name: "Modern Physics", chapters: "4 chapters", mcqs: "1,200+", icon: Brain },
];

const examLinks = [
  { name: "MDCAT", href: "/mdcat", mcqs: "58 MCQs in exam" },
  { name: "ECAT", href: "/ecat", mcqs: "30 MCQs in exam" },
  { name: "All Books", href: "/library", mcqs: "16,000+ total MCQs" },
];

const studyNotes = [
  "Physics scores usually rise when students review both the concept and the failure pattern behind each wrong MCQ.",
  "Timed chapter sets are useful because Physics often breaks down through speed pressure, not only weak theory.",
  "Repeated exposure to formulas, units, graphs, and application-style questions matters more than passive reading.",
];

const relatedGuides = [
  { title: "MDCAT Physics Preparation Strategy", href: "/guides/mdcat-physics-preparation-strategy" },
  { title: "ECAT Physics Preparation Strategy", href: "/guides/ecat-physics-preparation-strategy" },
];

export default async function PhysicsLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-600/10 border border-cyan-600/20 mb-6">
              <Zap className="h-4 w-4 text-cyan-600" />
              <span className="text-sm font-semibold text-cyan-600">
                MDCAT & ECAT Physics
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Physics MCQs for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">
                MDCAT & ECAT {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master Physics with{" "}
              <span className="font-bold text-text-primary">6,000+ chapter-wise MCQs</span>
              {" "}from KIPS, STEP, Stars Academy & Dogar books. Practice Mechanics, Thermodynamics,
              Electromagnetism, and Modern Physics with instant feedback and AI explanations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-cyan-600 rounded-2xl hover:bg-cyan-700 transition-all duration-300 shadow-lg shadow-cyan-600/25"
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
              No credit card required • Free account unlocks demo chapters
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border-default bg-surface-tertiary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {[
              { icon: Zap, value: "6,000+", label: "Physics MCQs", desc: "Chapter-wise practice" },
              { icon: Users, value: "1,250+", label: "Active Students", desc: "Practicing Physics" },
              { icon: Trophy, value: "58", label: "MDCAT MCQs", desc: "28% of total marks" },
              { icon: Target, value: "21", label: "Chapters", desc: "FSc Part 1 & 2" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-cyan-600 border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-cyan-600 mb-1">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Physics Topics</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Comprehensive coverage of all Physics chapters for MDCAT and ECAT.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {topics.map((topic) => (
              <Link
                key={topic.name}
                href="/library"
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-cyan-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-600/10"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-cyan-600/10 text-cyan-600 mb-4">
                    <topic.icon className="h-6 w-6" />
                  </div>
                  <div className="text-lg font-bold text-text-primary mb-1">{topic.name}</div>
                  <div className="text-sm text-text-tertiary mb-2">{topic.chapters}</div>
                  <div className="text-lg font-bold text-cyan-600 mb-4">{topic.mcqs}</div>
                  <div className="inline-flex items-center text-sm font-semibold text-cyan-600 group-hover:translate-x-1 transition-transform">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Physics in Entry Tests</h2>
            <p className="text-text-secondary">Practice Physics MCQs for your target exam</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {examLinks.map((exam) => (
              <Link
                key={exam.name}
                href={exam.href}
                className="p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-cyan-600/50 transition-all duration-300 text-center"
              >
                <div className="text-lg font-bold text-text-primary mb-2">{exam.name}</div>
                <div className="text-sm text-cyan-600 font-semibold mb-4">{exam.mcqs}</div>
                <div className="inline-flex items-center text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors">
                  Go to {exam.name} <ArrowRight className="h-4 w-4 ml-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-border-default bg-surface-secondary/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-border-default bg-surface-primary p-8">
            <h2 className="text-3xl font-bold mb-4">How Physics practice should be structured</h2>
            <p className="text-text-secondary leading-relaxed mb-6">
              Physics becomes more manageable when practice is tied to a chapter and then reviewed
              carefully. Students often know the idea but still lose marks through rushed setup,
              sign mistakes, or formula confusion. That is exactly the type of error pattern a
              chapter-wise system can surface early.
            </p>
            <div className="space-y-4">
              {studyNotes.map((item) => (
                <div key={item} className="rounded-2xl border border-border-default bg-surface-secondary p-5 text-text-secondary">
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-border-default bg-surface-primary p-8">
            <h2 className="text-2xl font-bold mb-4">Related guides</h2>
            <div className="space-y-4">
              {relatedGuides.map((guide) => (
                <Link key={guide.href} href={guide.href} className="block rounded-2xl border border-border-default bg-surface-secondary p-5 hover:border-cyan-600/50 transition-colors">
                  <h3 className="font-bold">{guide.title}</h3>
                  <p className="mt-2 text-sm text-text-tertiary">Read guide</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Physics MCQs FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about Physics preparation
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
      <section className="py-20 bg-gradient-to-br from-cyan-600/10 to-blue-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Master Physics?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students practicing Physics MCQs with MCQ360.
            Start with free chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-cyan-600 rounded-2xl hover:bg-cyan-700 transition-all duration-300 shadow-lg"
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

      <PublicFooter />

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
            name: "MDCAT & ECAT Physics Preparation Course",
            description: "Complete Physics preparation for MDCAT and ECAT with 6,000+ chapter-wise MCQs covering Mechanics, Thermodynamics, Electromagnetism, and Modern Physics.",
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: topics.map((t) => t.name),
            educationalCredentialAwarded: "Physics Preparation Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT50H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
