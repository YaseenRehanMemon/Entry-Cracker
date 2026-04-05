import type { Metadata } from "next";
import Link from "next/link";
import { Languages, Users, Trophy, ArrowRight, Brain, Target, BookOpen, PenTool } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `English MCQs for MDCAT ECAT ${currentYear} | Practice Online | MCQ360`,
    description:
      `Practice 2,000+ English MCQs for MDCAT & ECAT ${currentYear}. Grammar, Vocabulary, Comprehension from KIPS, STEP, Stars & Dogar books. Improve your English score with instant feedback.`,
    keywords: [
      "english mcqs for mdcat",
      "english mcqs for ecat",
      "grammar mcqs",
      "vocabulary mcqs",
      "mdcat english practice",
      "ecat english mcqs",
      `english mcqs ${currentYear}`,
      "sentence correction mcqs",
      "synonyms antonyms mcqs",
      "reading comprehension mcqs",
    ],
    openGraph: {
      title: `English MCQs for MDCAT ECAT ${currentYear}`,
      description: `Master English with 2,000+ MCQs. Grammar, Vocabulary, Comprehension practice for MDCAT & ECAT.`,
      url: `${baseUrl}/subjects/english`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "English MCQs for MDCAT ECAT - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `English MCQs for MDCAT ECAT ${currentYear}`,
      description: `2,000+ English MCQs for MDCAT & ECAT preparation. Grammar, Vocabulary & Comprehension.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/subjects/english`,
    },
  };
}

const faqs = [
  {
    question: "How many English MCQs are in MDCAT and ECAT?",
    answer:
      "MDCAT English section has 30 multiple-choice questions (14% of total). ECAT English has 10 MCQs (10% of total). While English carries fewer marks than science subjects, it can be a score booster since questions are generally easier with proper preparation.",
  },
  {
    question: "What English topics are covered in MDCAT?",
    answer:
      "MDCAT English covers: Grammar (8-10 MCQs) including tenses, prepositions, articles; Vocabulary (8-10 MCQs) including synonyms, antonyms, analogies; and Reading Comprehension (10-12 MCQs) with 2-3 passages. Focus on all three areas for maximum marks.",
  },
  {
    question: "Are these English MCQs from entry test books?",
    answer:
      "Yes! All English MCQs are compiled from top entry test preparation books including KIPS, STEP, Stars Academy, and Dogar Publishers. Questions follow the exact pattern and difficulty level of MDCAT and ECAT English sections.",
  },
  {
    question: "How can I improve my English vocabulary for entry tests?",
    answer:
      "Read English newspapers daily (Dawn, News). Learn 10-15 new words daily with meanings and usage. Practice synonyms and antonyms regularly. Use flashcards for revision. Learn word roots, prefixes, and suffixes to decode unfamiliar words.",
  },
  {
    question: "What are the most common grammar topics in MDCAT English?",
    answer:
      "Most frequent grammar topics include: Prepositions (4-5 MCQs), Tenses (3-4 MCQs), Articles (2-3 MCQs), Subject-Verb Agreement (2-3 MCQs), and Sentence Correction (4-5 MCQs). Practice these topics extensively for better scores.",
  },
  {
    question: "Can I practice English MCQs for free?",
    answer:
      "Yes! MCQ360 offers free practice through selected English demo chapters. Access hundreds of English MCQs without payment. For complete access to all 2,000+ MCQs, affordable premium plans are available.",
  },
];

const topics = [
  { name: "Grammar", chapters: "10+ topics", mcqs: "800+", icon: PenTool },
  { name: "Vocabulary", chapters: "500+ words", mcqs: "600+", icon: BookOpen },
  { name: "Comprehension", chapters: "50+ passages", mcqs: "400+", icon: Brain },
  { name: "Analogies", chapters: "200+ pairs", mcqs: "200+", icon: Languages },
];

const examLinks = [
  { name: "MDCAT", href: "/mdcat", mcqs: "30 MCQs in exam" },
  { name: "ECAT", href: "/ecat", mcqs: "10 MCQs in exam" },
  { name: "All Books", href: "/library", mcqs: "16,000+ total MCQs" },
];

const studyNotes = [
  "English can become a score booster when grammar, vocabulary, and comprehension are practiced consistently.",
  "Students usually improve faster when they review why an option is wrong, not only why one answer is correct.",
  "Chapter-wise or topic-wise English practice helps identify whether the weak area is grammar, vocabulary, or comprehension speed.",
];

const relatedGuides = [
  { title: "How To Fix Wrong MCQs And Weak Chapters", href: "/guides/how-to-fix-wrong-mcqs-and-weak-chapters" },
  { title: "Why Chapter-Wise MCQ Practice Works Better", href: "/guides/why-chapter-wise-mcq-practice-works" },
];

export default async function EnglishLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-orange-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-600/10 border border-orange-600/20 mb-6">
              <Languages className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-semibold text-orange-600">
                MDCAT & ECAT English
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              English MCQs for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                MDCAT & ECAT {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master English with{" "}
              <span className="font-bold text-text-primary">2,000+ MCQs</span>
              {" "}from KIPS, STEP, Stars Academy & Dogar books. Practice Grammar, Vocabulary,
              and Reading Comprehension with instant feedback and AI explanations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-orange-600 rounded-2xl hover:bg-orange-700 transition-all duration-300 shadow-lg shadow-orange-600/25"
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
              { icon: Languages, value: "2,000+", label: "English MCQs", desc: "Chapter-wise practice" },
              { icon: Users, value: "1,250+", label: "Active Students", desc: "Practicing English" },
              { icon: Trophy, value: "30", label: "MDCAT MCQs", desc: "14% of total marks" },
              { icon: Target, value: "4", label: "Topic Areas", desc: "Grammar, Vocab, Comprehension" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-orange-600 border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-orange-600 mb-1">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">English Topics</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Comprehensive coverage of all English topics for MDCAT and ECAT.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {topics.map((topic) => (
              <Link
                key={topic.name}
                href="/library"
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-orange-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-orange-600/10"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-orange-600/10 text-orange-600 mb-4">
                    <topic.icon className="h-6 w-6" />
                  </div>
                  <div className="text-lg font-bold text-text-primary mb-1">{topic.name}</div>
                  <div className="text-sm text-text-tertiary mb-2">{topic.chapters}</div>
                  <div className="text-lg font-bold text-orange-600 mb-4">{topic.mcqs}</div>
                  <div className="inline-flex items-center text-sm font-semibold text-orange-600 group-hover:translate-x-1 transition-transform">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">English in Entry Tests</h2>
            <p className="text-text-secondary">Practice English MCQs for your target exam</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {examLinks.map((exam) => (
              <Link
                key={exam.name}
                href={exam.href}
                className="p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-orange-600/50 transition-all duration-300 text-center"
              >
                <div className="text-lg font-bold text-text-primary mb-2">{exam.name}</div>
                <div className="text-sm text-orange-600 font-semibold mb-4">{exam.mcqs}</div>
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
            <h2 className="text-3xl font-bold mb-4">How to improve English MCQ performance</h2>
            <p className="text-text-secondary leading-relaxed mb-6">
              English often looks easier than science subjects, which is exactly why students ignore
              its weak areas too long. Stronger performance usually comes from treating grammar,
              vocabulary, and comprehension as separate trainable parts instead of one vague subject.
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
                <Link key={guide.href} href={guide.href} className="block rounded-2xl border border-border-default bg-surface-secondary p-5 hover:border-orange-600/50 transition-colors">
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
              English MCQs FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about English preparation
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
      <section className="py-20 bg-gradient-to-br from-orange-600/10 to-red-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Improve Your English?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students practicing English MCQs with MCQ360.
            Start with free chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-orange-600 rounded-2xl hover:bg-orange-700 transition-all duration-300 shadow-lg"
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
            name: "MDCAT & ECAT English Preparation Course",
            description: "Complete English preparation for MDCAT and ECAT with 2,000+ MCQs covering Grammar, Vocabulary, Reading Comprehension, and Analogies.",
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: topics.map((t) => t.name),
            educationalCredentialAwarded: "English Preparation Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT25H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
