import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical, Atom, Users, Trophy, ArrowRight, Brain, Target, Beaker } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Chemistry MCQs for MDCAT ECAT ${currentYear} | Chapter Wise | MCQ360`,
    description:
      `Practice 7,000+ Chemistry MCQs for MDCAT & ECAT ${currentYear}. Chapter-wise questions from KIPS, STEP, Stars & Dogar books. Organic, Inorganic, Physical Chemistry with instant feedback.`,
    keywords: [
      "chemistry mcqs for mdcat",
      "chemistry mcqs for ecat",
      "chapter wise chemistry mcqs",
      "mdcat chemistry practice",
      "ecat chemistry mcqs",
      "organic chemistry mcqs",
      "physical chemistry mcqs",
      "inorganic chemistry mcqs",
      `chemistry mcqs ${currentYear}`,
      "kips chemistry mcqs",
    ],
    openGraph: {
      title: `Chemistry MCQs for MDCAT ECAT ${currentYear}`,
      description: `Master Chemistry with 7,000+ chapter-wise MCQs. Organic, Inorganic & Physical Chemistry practice.`,
      url: `${baseUrl}/subjects/chemistry`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "Chemistry MCQs for MDCAT ECAT - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Chemistry MCQs for MDCAT ECAT ${currentYear}`,
      description: `7,000+ chapter-wise Chemistry MCQs for MDCAT & ECAT preparation.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/subjects/chemistry`,
    },
  };
}

const faqs = [
  {
    question: "How many Chemistry MCQs are in MDCAT and ECAT?",
    answer:
      "MDCAT Chemistry section has 58 multiple-choice questions (28% of total). ECAT Chemistry has 30 MCQs (30% of total). Chemistry is a crucial subject for both exams, requiring strong conceptual understanding and extensive practice.",
  },
  {
    question: "Which Chemistry branches are covered?",
    answer:
      "MCQ360 covers all three branches: Organic Chemistry (reaction mechanisms, functional groups, hydrocarbons), Inorganic Chemistry (periodic table, chemical bonding, elements), and Physical Chemistry (stoichiometry, thermodynamics, equilibrium, kinetics).",
  },
  {
    question: "Are these Chemistry MCQs from FSc textbooks?",
    answer:
      "Yes! All Chemistry MCQs are based on FSc Part 1 and Part 2 Chemistry curriculum from Punjab Textbook Board. Questions cover both 1st year (Chapters 1-11) and 2nd year (Chapters 12-21) Chemistry including all reactions and concepts.",
  },
  {
    question: "What are the most important Chemistry chapters for MDCAT?",
    answer:
      "High-yield chapters include: Chemical Bonding (5-7 MCQs), Organic Chemistry fundamentals (8-10 MCQs), Hydrocarbons (6-8 MCQs), Chemical Equilibrium (4-6 MCQs), Acids Bases Salts (4-5 MCQs), and Biochemistry (4-6 MCQs).",
  },
  {
    question: "How can I improve my Chemistry MCQ accuracy?",
    answer:
      "Focus on understanding reaction mechanisms and concepts rather than memorization. Practice numerical problems regularly. Learn naming conventions and functional groups thoroughly. Review explanations for every wrong answer. Take timed chapter tests weekly.",
  },
  {
    question: "Can I practice Chemistry MCQs for free?",
    answer:
      "Yes! MCQ360 offers free practice through selected Chemistry demo chapters. Access hundreds of Chemistry MCQs without payment. For complete access to all 7,000+ MCQs, affordable premium plans are available.",
  },
];

const topics = [
  { name: "Organic Chemistry", chapters: "8 chapters", mcqs: "3,000+", icon: FlaskConical },
  { name: "Inorganic Chemistry", chapters: "6 chapters", mcqs: "2,000+", icon: Atom },
  { name: "Physical Chemistry", chapters: "7 chapters", mcqs: "2,000+", icon: Beaker },
];

const examLinks = [
  { name: "MDCAT", href: "/mdcat", mcqs: "58 MCQs in exam" },
  { name: "ECAT", href: "/ecat", mcqs: "30 MCQs in exam" },
  { name: "All Books", href: "/library", mcqs: "16,000+ total MCQs" },
];

const studyNotes = [
  "Chemistry improves faster when theory review is followed immediately by chapter-wise MCQs.",
  "Organic, inorganic, and physical branches need different revision styles, but all benefit from error tracking.",
  "Most Chemistry score loss comes from conceptual confusion plus skipped explanation review.",
];

const relatedGuides = [
  { title: "MDCAT Chemistry Preparation Strategy", href: "/guides/mdcat-chemistry-preparation-strategy" },
  { title: "How To Prepare For ECAT With Better Speed And Accuracy", href: "/guides/ecat-preparation-guide" },
];

export default async function ChemistryLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600/10 border border-purple-600/20 mb-6">
              <FlaskConical className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-semibold text-purple-600">
                MDCAT & ECAT Chemistry
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Chemistry MCQs for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
                MDCAT & ECAT {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master Chemistry with{" "}
              <span className="font-bold text-text-primary">7,000+ chapter-wise MCQs</span>
              {" "}from KIPS, STEP, Stars Academy & Dogar books. Practice Organic, Inorganic, and
              Physical Chemistry with instant feedback and AI explanations.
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
              { icon: FlaskConical, value: "7,000+", label: "Chemistry MCQs", desc: "Chapter-wise practice" },
              { icon: Users, value: "1,250+", label: "Active Students", desc: "Practicing Chemistry" },
              { icon: Trophy, value: "58", label: "MDCAT MCQs", desc: "28% of total marks" },
              { icon: Target, value: "21", label: "Chapters", desc: "FSc Part 1 & 2" },
            ].map((stat) => (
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

      {/* Topics Grid */}
      <section id="topics" className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Chemistry Branches</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Complete coverage of all Chemistry branches for MDCAT and ECAT.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {topics.map((topic) => (
              <Link
                key={topic.name}
                href="/library"
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-purple-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-600/10"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-purple-600/10 text-purple-600 mb-4">
                    <topic.icon className="h-6 w-6" />
                  </div>
                  <div className="text-xl font-bold text-text-primary mb-1">{topic.name}</div>
                  <div className="text-sm text-text-tertiary mb-2">{topic.chapters}</div>
                  <div className="text-lg font-bold text-purple-600 mb-4">{topic.mcqs}</div>
                  <div className="inline-flex items-center text-sm font-semibold text-purple-600 group-hover:translate-x-1 transition-transform">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Chemistry in Entry Tests</h2>
            <p className="text-text-secondary">Practice Chemistry MCQs for your target exam</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {examLinks.map((exam) => (
              <Link
                key={exam.name}
                href={exam.href}
                className="p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-purple-600/50 transition-all duration-300 text-center"
              >
                <div className="text-lg font-bold text-text-primary mb-2">{exam.name}</div>
                <div className="text-sm text-purple-600 font-semibold mb-4">{exam.mcqs}</div>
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
            <h2 className="text-3xl font-bold mb-4">What usually improves Chemistry scores</h2>
            <p className="text-text-secondary leading-relaxed mb-6">
              Students often treat Chemistry as a memorization subject only, but good performance
              depends on knowing why an option is right or wrong. Structured MCQ review makes it
              easier to separate weak reaction concepts from careless answering.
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
                <Link key={guide.href} href={guide.href} className="block rounded-2xl border border-border-default bg-surface-secondary p-5 hover:border-purple-600/50 transition-colors">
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
              Chemistry MCQs FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about Chemistry preparation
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
      <section className="py-20 bg-gradient-to-br from-purple-600/10 to-pink-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Master Chemistry?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students practicing Chemistry MCQs with MCQ360.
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
            name: "MDCAT & ECAT Chemistry Preparation Course",
            description: "Complete Chemistry preparation for MDCAT and ECAT with 7,000+ chapter-wise MCQs covering Organic, Inorganic, and Physical Chemistry.",
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: topics.map((t) => t.name),
            educationalCredentialAwarded: "Chemistry Preparation Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT55H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
