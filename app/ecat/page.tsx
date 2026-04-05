import type { Metadata } from "next";
import Link from "next/link";
import { Calculator, Users, Trophy, Clock, CheckCircle, ArrowRight, Brain, Target } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `ECAT MCQ Practice ${currentYear} | Free Online Preparation | MCQ360`,
    description:
      `Prepare for ECAT ${currentYear} with 12,000+ chapter-wise MCQs from KIPS, STEP, Stars & Dogar books. Free online practice for Engineering entry test with instant feedback and AI explanations.`,
    keywords: [
      "ecat mcq practice",
      "ecat preparation online",
      "ecat past papers",
      "free ecat online test pakistan",
      `ecat ${currentYear} entry test`,
      "ecat mathematics mcqs",
      "ecat physics mcqs",
      "ecat chemistry mcqs",
      "ecat english mcqs",
      "engineering entry test pakistan",
      "chapter wise ecat MCQs",
      "KIPS ECAT books",
    ],
    openGraph: {
      title: `ECAT MCQ Practice ${currentYear} | Free Online Preparation`,
      description: `Master ECAT ${currentYear} with 12,000+ MCQs from top books. Mathematics, Physics, Chemistry & English practice.`,
      url: `${baseUrl}/ecat`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "ECAT MCQ Practice Platform - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `ECAT MCQ Practice ${currentYear}`,
      description: `Prepare for ECAT ${currentYear} with 12,000+ chapter-wise MCQs. Free online practice.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/ecat`,
    },
  };
}

const faqs = [
  {
    question: `What is ECAT ${currentYear} and who should take it?`,
    answer:
      `ECAT (Engineering Colleges Admission Test) is the entrance examination for admission to engineering universities in Punjab, Pakistan. All students seeking admission to BSc Engineering programs must pass ECAT ${currentYear}. The test is conducted by UET Lahore and is accepted by all public and private engineering colleges in Punjab.`,
  },
  {
    question: "What is the ECAT exam pattern and syllabus?",
    answer:
      "ECAT consists of 100 multiple-choice questions to be solved in 100 minutes. The paper covers Mathematics (30 MCQs), Physics (30 MCQs), Chemistry (30 MCQs), and English (10 MCQs). Each correct answer carries 4 marks with 1 mark negative marking for incorrect answers. The syllabus is based on FSc Pre-Engineering curriculum.",
  },
  {
    question: "How difficult is the ECAT exam?",
    answer:
      "ECAT is considered a moderately difficult exam that tests conceptual understanding and problem-solving speed. Success requires strong fundamentals in Mathematics, Physics, and Chemistry from FSc, along with extensive MCQ practice. Students who practice 5,000+ MCQs and take regular mock tests typically score above 80%.",
  },
  {
    question: "Are these ECAT MCQs from past papers?",
    answer:
      "Yes! MCQ360 includes thousands of MCQs from past ECAT papers and top entry test preparation books including KIPS, STEP, and Stars Academy. All questions are organized chapter-wise and cover the complete FSc Pre-Engineering syllabus required for ECAT.",
  },
  {
    question: "What is a good ECAT score for engineering admission?",
    answer:
      "For top engineering universities like UET Lahore, a score of 85%+ (340+/400) is competitive. For other public universities, 70-80% is typically sufficient. Private universities may accept lower scores. Remember, ECAT is combined with FSc marks (50% weight each) for final merit calculation.",
  },
  {
    question: "How can I practice ECAT MCQs for free?",
    answer:
      "MCQ360 offers free practice through selected demo chapters across many books. You can access hundreds of ECAT MCQs without any payment. For complete access to all 12,000+ MCQs across all subjects, affordable premium plans are available.",
  },
];

const examStats = [
  { icon: Calculator, value: "12,000+", label: "ECAT MCQs", desc: "From KIPS, STEP, Stars & Dogar" },
  { icon: Users, value: "1,250+", label: "Active Students", desc: "Preparing for ECAT" },
  { icon: Trophy, value: "100", label: "Exam MCQs", desc: "100 minutes, -1 negative marking" },
  { icon: CheckCircle, value: "400", label: "Total Marks", desc: "4 marks per correct answer" },
];

const subjects = [
  { name: "Mathematics", slug: "mathematics", mcqs: "4,000+", color: "from-blue-500 to-indigo-600", exam: "ECAT" },
  { name: "Physics", slug: "physics", mcqs: "3,500+", color: "from-cyan-500 to-blue-600", exam: "ECAT" },
  { name: "Chemistry", slug: "chemistry", mcqs: "3,000+", color: "from-purple-500 to-pink-600", exam: "ECAT" },
  { name: "English", slug: "english", mcqs: "1,000+", color: "from-orange-500 to-red-600", exam: "ECAT" },
];

const preparationAngles = [
  {
    title: "Treat timing as part of preparation",
    description:
      "ECAT is not only a syllabus exam. It is also a speed exam. If timing starts too late in your preparation, you usually discover slow chapters when it is already expensive to fix them.",
  },
  {
    title: "Negative marking changes decision quality",
    description:
      "Students need to train for answer selection, not only answer finding. The right routine teaches when to attempt, when to narrow options, and when to protect the score instead of forcing a guess.",
  },
  {
    title: "Mathematics and Physics need repeated exposure",
    description:
      "These subjects improve through repeated solving, not one-time understanding. Chapter-wise sets, timed blocks, and post-test review are what convert theory into score.",
  },
];

const scoreHabits = [
  "Use chapter-wise practice until the weak formulas and patterns become obvious.",
  "Run short timed sessions during the week instead of relying only on full mocks.",
  "Track careless mistakes separately from conceptual mistakes.",
  "Review the slowest chapters first after every timed test.",
];

const relatedGuides = [
  { title: "How To Prepare For ECAT With Better Speed And Accuracy", href: "/guides/ecat-preparation-guide" },
  { title: "ECAT Mathematics Preparation Strategy", href: "/guides/ecat-mathematics-preparation-strategy" },
  { title: "ECAT Physics Preparation Strategy", href: "/guides/ecat-physics-preparation-strategy" },
];

export default async function ECATLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600/10 border border-blue-600/20 mb-6">
              <Calculator className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-600">
                ECAT {currentYear} Preparation
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              ECAT MCQ Practice{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master ECAT with{" "}
              <span className="font-bold text-text-primary">12,000+ chapter-wise MCQs</span>
              {" "}from KIPS, STEP, Stars Academy & Dogar books. Practice Mathematics, Physics,
              Chemistry & English with instant feedback and AI explanations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-blue-600 rounded-2xl hover:bg-blue-700 transition-all duration-300 shadow-lg shadow-blue-600/25"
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
              No credit card required • Free account unlocks demo chapters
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
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-blue-600 border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-blue-600 mb-1">
                  {stat.label}
                </div>
                <div className="text-xs text-text-tertiary">{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subject Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">ECAT Subjects</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Complete MCQ coverage for all ECAT subjects based on FSc Pre-Engineering syllabus.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {subjects.map((subject) => (
              <Link
                key={subject.slug}
                href={`/subjects/${subject.slug}`}
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-blue-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-600/10"
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${subject.color} opacity-0 group-hover:opacity-5 transition-opacity`}
                />
                <div className="relative">
                  <div className="text-4xl font-bold text-text-primary mb-2">{subject.mcqs}</div>
                  <div className="text-lg font-bold text-text-primary mb-1">{subject.name}</div>
                  <div className="text-sm text-text-tertiary mb-4">MCQs for {subject.exam}</div>
                  <div className="inline-flex items-center text-sm font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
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
            <p className="text-text-secondary">Four simple steps to ECAT success</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                icon: Target,
                title: "Choose Subject",
                desc: "Select Mathematics, Physics, Chemistry, or English",
                step: "01",
              },
              {
                icon: Calculator,
                title: "Pick a Chapter",
                desc: "Browse chapters from KIPS, STEP, or Stars books",
                step: "02",
              },
              {
                icon: Brain,
                title: "Solve MCQs",
                desc: "Practice with instant feedback and detailed explanations",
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
                  <div className="text-5xl font-bold text-blue-600/20 mb-4">{item.step}</div>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600/10 text-blue-600 mb-4">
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

      <section className="py-20 border-t border-border-default bg-surface-secondary/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 space-y-12">
          <div className="max-w-3xl">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How serious ECAT students should practice</h2>
            <p className="text-text-secondary leading-relaxed text-lg">
              Good ECAT preparation is usually visible in the routine, not in motivation. Students
              who improve steadily tend to combine chapter control, timed sets, negative-marking
              discipline, and review. That is why the public side of MCQ360 focuses on study
              structure instead of only selling access.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {preparationAngles.map((item) => (
              <div key={item.title} className="rounded-3xl border border-border-default bg-surface-primary p-7">
                <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                <p className="text-text-secondary leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-3xl border border-border-default bg-surface-secondary p-8">
            <h2 className="text-3xl font-bold mb-4">ECAT habits that usually lift scores</h2>
            <p className="text-text-secondary leading-relaxed mb-6">
              Students who keep missing expected scores usually have one of three issues: they solve
              too randomly, they ignore timing too long, or they fail to review mistakes carefully
              enough. A stronger weekly routine usually looks like this:
            </p>
            <div className="space-y-4">
              {scoreHabits.map((habit, index) => (
                <div key={habit} className="flex gap-4 rounded-2xl border border-border-default bg-surface-primary p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600/10 font-bold text-blue-600">
                    {index + 1}
                  </div>
                  <p className="text-text-secondary leading-relaxed">{habit}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-border-default bg-surface-secondary p-8">
            <h2 className="text-2xl font-bold mb-4">Related ECAT guides</h2>
            <div className="space-y-4">
              {relatedGuides.map((guide) => (
                <Link
                  key={guide.href}
                  href={guide.href}
                  className="block rounded-2xl border border-border-default bg-surface-primary p-5 hover:border-blue-600/50 transition-colors"
                >
                  <h3 className="font-bold text-lg">{guide.title}</h3>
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
              ECAT {currentYear} FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about ECAT preparation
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
      <section className="py-20 bg-gradient-to-br from-blue-600/10 to-indigo-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Crack ECAT {currentYear}?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students preparing for engineering admission with MCQ360.
            Start with free chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-blue-600 rounded-2xl hover:bg-blue-700 transition-all duration-300 shadow-lg"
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
            name: `ECAT ${currentYear} Preparation Course`,
            description: `Complete ECAT preparation with 12,000+ MCQs from KIPS, STEP, Stars Academy, and Dogar books. Chapter-wise practice for Mathematics, Physics, Chemistry, and English.`,
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: subjects.map((s) => s.name),
            educationalCredentialAwarded: "ECAT Preparation Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT80H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
