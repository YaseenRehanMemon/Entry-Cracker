import type { Metadata } from "next";
import Link from "next/link";
import { Dna, BookOpen, Users, Trophy, ArrowRight, Brain, Target, Microscope } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Biology MCQs for MDCAT ${currentYear} | Chapter Wise Practice | MCQ360`,
    description:
      `Practice 8,000+ Biology MCQs for MDCAT ${currentYear}. Chapter-wise questions from KIPS, STEP, Stars & Dogar books. Cell Biology, Genetics, Human Physiology, and more with instant feedback.`,
    keywords: [
      "biology mcqs for mdcat",
      "chapter wise biology mcqs",
      "mdcat biology practice",
      "kips biology mcqs",
      "step biology mcqs",
      "fsc biology mcqs",
      `biology mcqs ${currentYear}`,
      "cell biology mcqs",
      "genetics mcqs",
      "human physiology mcqs",
    ],
    openGraph: {
      title: `Biology MCQs for MDCAT ${currentYear} | Chapter Wise Practice`,
      description: `Master MDCAT Biology with 8,000+ chapter-wise MCQs. Cell Biology, Genetics, Human Physiology & more.`,
      url: `${baseUrl}/subjects/biology`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "Biology MCQs for MDCAT - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Biology MCQs for MDCAT ${currentYear}`,
      description: `8,000+ chapter-wise Biology MCQs for MDCAT preparation.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/subjects/biology`,
    },
  };
}

const faqs = [
  {
    question: "How many Biology MCQs are in MDCAT?",
    answer:
      "MDCAT Biology section consists of 88 multiple-choice questions out of total 210 MCQs. This makes Biology the most important subject in MDCAT, carrying approximately 42% of total marks. Strong Biology preparation is essential for a good MDCAT score.",
  },
  {
    question: "Which Biology chapters are most important for MDCAT?",
    answer:
      "High-yield Biology chapters for MDCAT include: Cell Biology (8-10 MCQs), Genetics & Inheritance (10-12 MCQs), Human Physiology (15-18 MCQs), Bioenergetics (6-8 MCQs), Support & Movement (5-7 MCQs), and Biotechnology (4-6 MCQs). Focus on these chapters for maximum marks.",
  },
  {
    question: "Are these Biology MCQs from FSc textbooks?",
    answer:
      "Yes! All Biology MCQs on MCQ360 are based on the FSc Part 1 and Part 2 Biology curriculum prescribed by Punjab Textbook Board. Questions cover both 1st year (Chapters 1-15) and 2nd year (Chapters 16-27) Biology content.",
  },
  {
    question: "How can I improve my Biology MCQ solving speed?",
    answer:
      "Practice timed chapter-wise tests regularly. Start with understanding concepts thoroughly, then practice MCQs daily. Review explanations for wrong answers. Take full-length Biology mock tests weekly. Aim to solve each Biology MCQ in under 60 seconds during practice.",
  },
  {
    question: "What is the best way to memorize Biology facts for MDCAT?",
    answer:
      "Use active recall and spaced repetition. Create flashcards for definitions, processes, and classifications. Draw diagrams and flowcharts. Practice MCQs regularly to reinforce memory. Teach concepts to others. Review difficult topics every few days.",
  },
  {
    question: "Can I practice Biology MCQs for free on MCQ360?",
    answer:
      "Yes! MCQ360 offers free practice through selected Biology demo chapters. You can access hundreds of Biology MCQs without any payment. For complete access to all 8,000+ MCQs, affordable premium plans are available.",
  },
];

const topics = [
  { name: "Cell Biology", chapters: "4 chapters", mcqs: "1,200+", icon: Microscope },
  { name: "Genetics & Inheritance", chapters: "3 chapters", mcqs: "1,000+", icon: Dna },
  { name: "Human Physiology", chapters: "8 chapters", mcqs: "2,500+", icon: Brain },
  { name: "Bioenergetics", chapters: "2 chapters", mcqs: "800+", icon: Target },
  { name: "Support & Movement", chapters: "2 chapters", mcqs: "600+", icon: Trophy },
  { name: "Biotechnology", chapters: "2 chapters", mcqs: "500+", icon: BookOpen },
];

const examLinks = [
  { name: "MDCAT", href: "/mdcat", mcqs: "88 MCQs in exam" },
  { name: "ECAT", href: "/ecat", mcqs: "30 MCQs in exam" },
  { name: "All Books", href: "/library", mcqs: "Browse all MCQs" },
];

const studyNotes = [
  "Biology rewards repetition and accurate wording more than rushed reading.",
  "Chapter-wise MCQs help expose recall gaps before they become full-paper mistakes.",
  "Weak chapters need planned return loops, not just one review at the end.",
];

const relatedGuides = [
  { title: "MDCAT Biology Preparation Strategy", href: "/guides/mdcat-biology-preparation-strategy" },
  { title: "How To Prepare For MDCAT Effectively", href: "/guides/mdcat-preparation-guide" },
];

export default async function BiologyLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600/10 border border-emerald-600/20 mb-6">
              <Dna className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-600">
                MDCAT Biology
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Biology MCQs for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">
                MDCAT {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master MDCAT Biology with{" "}
              <span className="font-bold text-text-primary">8,000+ chapter-wise MCQs</span>
              {" "}from KIPS, STEP, Stars Academy & Dogar books. Practice Cell Biology, Genetics,
              Human Physiology, and more with instant feedback and AI explanations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-emerald-600 rounded-2xl hover:bg-emerald-700 transition-all duration-300 shadow-lg shadow-emerald-600/25"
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
              { icon: BookOpen, value: "8,000+", label: "Biology MCQs", desc: "Chapter-wise practice" },
              { icon: Users, value: "1,250+", label: "Active Students", desc: "Practicing Biology" },
              { icon: Trophy, value: "88", label: "MDCAT MCQs", desc: "42% of total marks" },
              { icon: Target, value: "27", label: "Chapters", desc: "FSc Part 1 & 2" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-emerald-600 border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-emerald-600 mb-1">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Biology Topics</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Comprehensive coverage of all FSc Biology chapters for MDCAT.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {topics.map((topic) => (
              <Link
                key={topic.name}
                href="/library"
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-emerald-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-600/10"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-600/10 text-emerald-600 mb-4">
                    <topic.icon className="h-6 w-6" />
                  </div>
                  <div className="text-xl font-bold text-text-primary mb-1">{topic.name}</div>
                  <div className="text-sm text-text-tertiary mb-2">{topic.chapters}</div>
                  <div className="text-lg font-bold text-emerald-600 mb-4">{topic.mcqs}</div>
                  <div className="inline-flex items-center text-sm font-semibold text-emerald-600 group-hover:translate-x-1 transition-transform">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Biology in Entry Tests</h2>
            <p className="text-text-secondary">Practice Biology MCQs for your target exam</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {examLinks.map((exam) => (
              <Link
                key={exam.name}
                href={exam.href}
                className="p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-emerald-600/50 transition-all duration-300 text-center"
              >
                <div className="text-lg font-bold text-text-primary mb-2">{exam.name}</div>
                <div className="text-sm text-emerald-600 font-semibold mb-4">{exam.mcqs}</div>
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
            <h2 className="text-3xl font-bold mb-4">How to practice Biology more effectively</h2>
            <p className="text-text-secondary leading-relaxed mb-6">
              Biology usually looks simple until students start missing close options under pressure.
              That is why strong Biology preparation depends on repeated chapter-wise solving,
              explanation review, and revisiting weak recall zones regularly.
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
                <Link key={guide.href} href={guide.href} className="block rounded-2xl border border-border-default bg-surface-secondary p-5 hover:border-emerald-600/50 transition-colors">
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
              Biology MCQs FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about Biology preparation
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
      <section className="py-20 bg-gradient-to-br from-emerald-600/10 to-teal-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Master Biology?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students practicing Biology MCQs with MCQ360.
            Start with free chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-emerald-600 rounded-2xl hover:bg-emerald-700 transition-all duration-300 shadow-lg"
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
            name: "MDCAT Biology Preparation Course",
            description: "Complete Biology preparation for MDCAT with 8,000+ chapter-wise MCQs covering Cell Biology, Genetics, Human Physiology, and all FSc topics.",
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: topics.map((t) => t.name),
            educationalCredentialAwarded: "MDCAT Biology Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT60H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
