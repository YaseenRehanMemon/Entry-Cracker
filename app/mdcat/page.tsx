import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Users, Trophy, Clock, CheckCircle, ArrowRight, Brain, Target } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `MDCAT MCQ Practice ${currentYear} | Free Online Preparation | MCQ360`,
    description:
      `Prepare for MDCAT ${currentYear} with 16,000+ chapter-wise MCQs from KIPS, STEP, Stars & Dogar books. Free online practice with instant feedback, AI explanations, and real exam simulation. Join 1,250+ students.`,
    keywords: [
      "mdcat mcq practice",
      "mdcat preparation online pakistan",
      "mdcat past papers mcqs",
      "free mdcat online test",
      `mdcat ${currentYear} preparation`,
      "mdcat biology mcqs",
      "mdcat chemistry mcqs",
      "mdcat physics mcqs",
      "mdcat english mcqs",
      "chapter wise mdcat MCQs",
      "KIPS MDCAT books",
      "STEP MDCAT books",
    ],
    openGraph: {
      title: `MDCAT MCQ Practice ${currentYear} | Free Online Preparation`,
      description: `Master MDCAT ${currentYear} with 16,000+ MCQs from top books. Chapter-wise practice, instant feedback, AI explanations.`,
      url: `${baseUrl}/mdcat`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "MDCAT MCQ Practice Platform - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `MDCAT MCQ Practice ${currentYear}`,
      description: `Prepare for MDCAT ${currentYear} with 16,000+ chapter-wise MCQs. Free online practice.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/mdcat`,
    },
  };
}

// FAQ data for schema and visible content
const faqs = [
  {
    question: `What is MDCAT ${currentYear} and who needs to take it?`,
    answer:
      `MDCAT (Medical and Dental College Admission Test) is a mandatory entrance exam for admission to MBBS and BDS programs in Pakistan. All students seeking admission to public and private medical colleges must pass MDCAT ${currentYear} with the required passing score (currently 50% for public colleges, varies for private).`,
  },
  {
    question: "How many MCQs are in the MDCAT exam?",
    answer:
      "MDCAT consists of 210 multiple-choice questions to be solved in 3.5 hours (210 minutes). The paper covers Biology (88 MCQs), Chemistry (58 MCQs), Physics (58 MCQs), and English (30 MCQs). Each correct answer carries 1 mark with NO negative marking.",
  },
  {
    question: "What is the best way to prepare for MDCAT?",
    answer:
      "The most effective MDCAT preparation strategy includes: (1) Mastering FSc textbook concepts, (2) Practicing chapter-wise MCQs from reputable books like KIPS, STEP, and Stars Academy, (3) Taking timed mock tests to build speed and accuracy, (4) Reviewing mistakes and understanding explanations, and (5) Consistent daily practice of at least 100-200 MCQs.",
  },
  {
    question: "Are these MDCAT MCQs from past papers?",
    answer:
      "Yes! MCQ360 includes thousands of MCQs from past MDCAT papers and top entry test books including KIPS, STEP, Stars Academy, and Dogar Publishers. All questions are organized chapter-wise according to the FSc curriculum and updated for the latest MDCAT syllabus.",
  },
  {
    question: "Can I practice MDCAT MCQs for free?",
    answer:
      "Yes! MCQ360 offers free practice through selected demo chapters across many books. You can try hundreds of MCQs without any payment. For full access to all 16,000+ MCQs, premium plans are available at affordable prices.",
  },
  {
    question: "How is MCQ360 different from physical books?",
    answer:
      "MCQ360 provides instant feedback, detailed AI-powered explanations, progress tracking, mistake books, timed practice modes, and mobile accessibility. Unlike physical books, you can track your performance, identify weak areas, and practice anywhere on any device.",
  },
];

const examStats = [
  { icon: BookOpen, value: "16,000+", label: "MDCAT MCQs", desc: "From KIPS, STEP, Stars & Dogar" },
  { icon: Users, value: "1,250+", label: "Active Students", desc: "Preparing for MDCAT" },
  { icon: Trophy, value: "210", label: "Exam MCQs", desc: "3.5 hours, No negative marking" },
  { icon: CheckCircle, value: "100%", label: "Syllabus Covered", desc: "FSc + Past Papers" },
];

const subjects = [
  { name: "Biology", slug: "biology", mcqs: "8,000+", color: "from-emerald-500 to-teal-600" },
  { name: "Chemistry", slug: "chemistry", mcqs: "4,000+", color: "from-purple-500 to-indigo-600" },
  { name: "Physics", slug: "physics", mcqs: "3,000+", color: "from-blue-500 to-cyan-600" },
  { name: "English", slug: "english", mcqs: "1,000+", color: "from-orange-500 to-red-600" },
];

const preparationPillars = [
  {
    title: "Build chapter control before mixed tests",
    description:
      "Most MDCAT students underperform because they jump into random MCQs too early. The stronger route is to finish one chapter, solve its MCQs, review mistakes, and only then move into mixed revision.",
  },
  {
    title: "Use Biology and Chemistry to create score stability",
    description:
      "Biology and Chemistry usually carry the widest recall load. They reward repetition and explanation review more than last-minute cramming. A stable MCQ system helps convert reading into recall.",
  },
  {
    title: "Track wrong questions, not only correct ones",
    description:
      "Wrong attempts are the clearest signal of what still breaks under pressure. When your platform shows weak chapters and repeated error patterns, revision becomes targeted instead of random.",
  },
];

const weeklyPlan = [
  "Study one concept block and solve its chapter-wise MCQs the same day.",
  "Reserve one session only for reviewing wrongly attempted questions.",
  "Mix older weak chapters into the week so recall does not decay.",
  "Use one timed session weekly to measure exam-speed improvement.",
];

const relatedGuides = [
  { title: "How To Prepare For MDCAT Effectively", href: "/guides/mdcat-preparation-guide" },
  { title: "MDCAT Biology Preparation Strategy", href: "/guides/mdcat-biology-preparation-strategy" },
  { title: "MDCAT Chemistry Preparation Strategy", href: "/guides/mdcat-chemistry-preparation-strategy" },
];

export default async function MDCATLandingPage() {

  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
              <Brain className="h-4 w-4 text-accent" />
              <span className="text-sm font-semibold text-accent">
                MDCAT {currentYear} Preparation
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              MDCAT MCQ Practice{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-blue-600">
                {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master MDCAT with {` `}
              <span className="font-bold text-text-primary">16,000+ chapter-wise MCQs</span>
              {` `}from KIPS, STEP, Stars Academy & Dogar books. Practice online with instant
              feedback, AI explanations, and real exam simulation.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-accent rounded-2xl hover:opacity-90 transition-all duration-300 shadow-lg shadow-accent/25"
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
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-accent border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-accent mb-1">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">MDCAT Subjects</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Comprehensive MCQ coverage for all MDCAT subjects, organized chapter-wise
              according to FSc curriculum.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {subjects.map((subject) => (
              <Link
                key={subject.slug}
                href={`/subjects/${subject.slug}`}
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10"
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${subject.color} opacity-0 group-hover:opacity-5 transition-opacity`}
                />
                <div className="relative">
                  <div className="text-4xl font-bold text-text-primary mb-2">{subject.mcqs}</div>
                  <div className="text-lg font-bold text-text-primary mb-1">{subject.name}</div>
                  <div className="text-sm text-text-tertiary mb-4">MCQs for MDCAT</div>
                  <div className="inline-flex items-center text-sm font-semibold text-accent group-hover:translate-x-1 transition-transform">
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
            <p className="text-text-secondary">Four simple steps to MDCAT success</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                icon: Target,
                title: "Choose Your Subject",
                desc: "Select Biology, Chemistry, Physics, or English from our library",
                step: "01",
              },
              {
                icon: BookOpen,
                title: "Pick a Chapter",
                desc: "Browse chapters from KIPS, STEP, Stars, or Dogar books",
                step: "02",
              },
              {
                icon: Brain,
                title: "Practice MCQs",
                desc: "Solve questions with instant feedback and AI explanations",
                step: "03",
              },
              {
                icon: Trophy,
                title: "Track Progress",
                desc: "Monitor your improvement with detailed analytics",
                step: "04",
              },
            ].map((item) => (
              <div key={item.title} className="relative">
                <div className="p-6 rounded-2xl bg-surface-secondary border border-border-default h-full">
                  <div className="text-5xl font-bold text-accent/20 mb-4">{item.step}</div>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10 text-accent mb-4">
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
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">A better MDCAT preparation structure</h2>
            <p className="text-text-secondary leading-relaxed text-lg">
              Public landing pages are useful only when they actually help students think more clearly
              about prep. If your MDCAT routine still depends on scattered books, screenshots, and
              random MCQ sets, your revision quality usually stays weak. Structured practice works
              better because it turns preparation into something measurable.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {preparationPillars.map((pillar) => (
              <div key={pillar.title} className="rounded-3xl border border-border-default bg-surface-primary p-7">
                <h3 className="text-2xl font-bold mb-3">{pillar.title}</h3>
                <p className="text-text-secondary leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-3xl border border-border-default bg-surface-secondary p-8">
            <h2 className="text-3xl font-bold mb-4">A realistic weekly MDCAT routine</h2>
            <p className="text-text-secondary leading-relaxed mb-6">
              Students usually need a system that keeps theory, practice, and revision connected.
              The point is not to stay busy all day. The point is to make sure each week produces
              stronger recall, cleaner accuracy, and fewer repeated mistakes.
            </p>
            <div className="space-y-4">
              {weeklyPlan.map((item, index) => (
                <div key={item} className="flex gap-4 rounded-2xl border border-border-default bg-surface-primary p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 font-bold text-accent">
                    {index + 1}
                  </div>
                  <p className="text-text-secondary leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-border-default bg-surface-secondary p-8">
            <h2 className="text-2xl font-bold mb-4">Related MDCAT guides</h2>
            <div className="space-y-4">
              {relatedGuides.map((guide) => (
                <Link
                  key={guide.href}
                  href={guide.href}
                  className="block rounded-2xl border border-border-default bg-surface-primary p-5 hover:border-accent/50 transition-colors"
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
              MDCAT {currentYear} FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about MDCAT preparation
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
      <section className="py-20 bg-gradient-to-br from-accent/10 to-blue-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Ace MDCAT {currentYear}?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students who are preparing smarter with MCQ360. Start with free
            chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-accent rounded-2xl hover:opacity-90 transition-all duration-300 shadow-lg"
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
            name: `MDCAT ${currentYear} Preparation Course`,
            description: `Complete MDCAT preparation with 16,000+ MCQs from KIPS, STEP, Stars Academy, and Dogar books. Chapter-wise practice for Biology, Chemistry, Physics, and English.`,
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: subjects.map((s) => s.name),
            educationalCredentialAwarded: "MDCAT Preparation Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT100H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
