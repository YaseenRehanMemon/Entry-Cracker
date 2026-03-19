import type { Metadata } from "next";
import Link from "next/link";
import { Stethoscope, Users, Trophy, Clock, CheckCircle, ArrowRight, Brain, Target } from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import Logo from "@/components/ui/Logo";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `NUMS MDCAT MCQ Practice ${currentYear} | Entry Test Preparation | MCQ360`,
    description:
      `Prepare for NUMS MDCAT ${currentYear} with 8,000+ chapter-wise MCQs. Practice for Army Medical College and NUMS affiliated colleges with instant feedback and detailed explanations.`,
    keywords: [
      "nums mdcat mcqs",
      "nums entry test preparation",
      "nums past papers",
      `nums ${currentYear}`,
      "army medical college entry test",
      "nums mbbs admission",
      "nums bds admission",
      "nums net preparation",
      "chapter wise nums mcqs",
      "amc entry test",
    ],
    openGraph: {
      title: `NUMS MDCAT MCQ Practice ${currentYear} | Entry Test Preparation`,
      description: `Master NUMS MDCAT ${currentYear} with 8,000+ MCQs. Army Medical College and affiliated colleges preparation.`,
      url: `${baseUrl}/nums`,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "NUMS MDCAT MCQ Practice Platform - MCQ360",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `NUMS MDCAT MCQ Practice ${currentYear}`,
      description: `Prepare for NUMS MDCAT ${currentYear} with 8,000+ chapter-wise MCQs.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: `${baseUrl}/nums`,
    },
  };
}

const faqs = [
  {
    question: `What is NUMS MDCAT ${currentYear} and who should take it?`,
    answer:
      `NUMS (National University of Medical Sciences) MDCAT is the entrance examination for admission to Army Medical College (AMC) and other NUMS affiliated medical and dental colleges in Pakistan. NUMS MDCAT ${currentYear} is required for MBBS and BDS programs at AMC Rawalpindi, CMH Lahore, CMH Multan, and other affiliated institutions.`,
  },
  {
    question: "What is the NUMS MDCAT exam pattern?",
    answer:
      "NUMS MDCAT consists of 200 multiple-choice questions to be solved in 180 minutes (3 hours). The paper covers Biology (80 MCQs), Chemistry (60 MCQs), Physics (60 MCQs), and English (40 MCQs). Each correct answer carries 1 mark with NO negative marking. The difficulty level is generally higher than regular MDCAT.",
  },
  {
    question: "What is the passing score for NUMS MDCAT?",
    answer:
      "For Army Medical College (AMC), a score of 90%+ (180+/200) is typically required for MBBS. For other NUMS affiliated colleges, 75-85% may be sufficient. NUMS merit is calculated as 50% NUMS MDCAT + 40% FSc/HSSC + 10% Matric/SSC marks.",
  },
  {
    question: "How is NUMS MDCAT different from regular MDCAT?",
    answer:
      "NUMS MDCAT is generally more challenging with higher difficulty questions. It has 200 MCQs compared to 210 in regular MDCAT. NUMS also has separate merit lists for military and civilian candidates. AMC is one of Pakistan's most prestigious medical colleges with very high competition.",
  },
  {
    question: "Are these NUMS MDCAT MCQs from past papers?",
    answer:
      "Yes! MCQ360 includes thousands of MCQs from past NUMS entry test papers and top preparation books. All questions are organized chapter-wise and cover the complete FSc Pre-Medical curriculum required for NUMS MDCAT.",
  },
  {
    question: "Can I practice NUMS MDCAT MCQs for free?",
    answer:
      "Yes! MCQ360 offers free practice with the first 2 chapters of each book. You can access hundreds of NUMS MDCAT MCQs without any payment. For complete access to all 8,000+ MCQs, affordable premium plans are available.",
  },
];

const examStats = [
  { icon: Stethoscope, value: "8,000+", label: "NUMS MCQs", desc: "From past papers & books" },
  { icon: Users, value: "1,250+", label: "Active Students", desc: "Preparing for NUMS" },
  { icon: Trophy, value: "200", label: "Exam MCQs", desc: "180 minutes, No negative marking" },
  { icon: CheckCircle, value: "50%", label: "MDCAT Weightage", desc: "In final merit calculation" },
];

const colleges = [
  { name: "Army Medical College", location: "Rawalpindi", merit: "95%+", color: "from-red-600 to-rose-600" },
  { name: "CMH Lahore Medical", location: "Lahore", merit: "90%+", color: "from-blue-600 to-indigo-600" },
  { name: "CMH Multan", location: "Multan", merit: "85%+", color: "from-emerald-600 to-teal-600" },
];

export default async function NUMSLandingPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-red-600/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-600/10 border border-red-600/20 mb-6">
              <Stethoscope className="h-4 w-4 text-red-600" />
              <span className="text-sm font-semibold text-red-600">
                NUMS MDCAT {currentYear} Preparation
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              NUMS MDCAT MCQ Practice{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-600">
                {currentYear}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed">
              Master NUMS MDCAT with{" "}
              <span className="font-bold text-text-primary">8,000+ chapter-wise MCQs</span>
              {" "}for Army Medical College and NUMS affiliated institutions. Practice with
              instant feedback and detailed explanations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/library"
                className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-red-600 rounded-2xl hover:bg-red-700 transition-all duration-300 shadow-lg shadow-red-600/25"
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
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-secondary text-red-600 border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold text-text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-bold uppercase tracking-wider text-red-600 mb-1">
                  {stat.label}
                </div>
                <div className="text-xs text-text-tertiary">{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Colleges Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">NUMS Affiliated Colleges</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Prepare for admission to top NUMS medical colleges across Pakistan.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            {colleges.map((college) => (
              <Link
                key={college.name}
                href="/library"
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-red-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-600/10"
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${college.color} opacity-0 group-hover:opacity-5 transition-opacity`}
                />
                <div className="relative">
                  <div className="text-lg font-bold text-text-primary mb-1">{college.name}</div>
                  <div className="text-sm text-text-tertiary mb-2">{college.location}</div>
                  <div className="text-xs font-semibold text-accent mb-4">
                    Expected Merit: {college.merit}
                  </div>
                  <div className="inline-flex items-center text-sm font-semibold text-red-600 group-hover:translate-x-1 transition-transform">
                    Prepare Now <ArrowRight className="h-4 w-4 ml-1" />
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
            <p className="text-text-secondary">Four simple steps to NUMS admission</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                icon: Target,
                title: "Choose Subject",
                desc: "Select Biology, Chemistry, Physics, or English",
                step: "01",
              },
              {
                icon: Stethoscope,
                title: "Pick a Chapter",
                desc: "Browse chapters from KIPS, STEP, or Stars books",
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
                  <div className="text-5xl font-bold text-red-600/20 mb-4">{item.step}</div>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-red-600/10 text-red-600 mb-4">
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
              NUMS MDCAT {currentYear} FAQs
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about NUMS MDCAT preparation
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
      <section className="py-20 bg-gradient-to-br from-red-600/10 to-rose-600/10">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Join Army Medical College?
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
            Join 1,250+ students preparing for NUMS admission with MCQ360.
            Start with free chapters today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-red-600 rounded-2xl hover:bg-red-700 transition-all duration-300 shadow-lg"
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
            name: `NUMS MDCAT ${currentYear} Preparation Course`,
            description: `Complete NUMS MDCAT preparation with 8,000+ MCQs for Army Medical College and NUMS affiliated medical institutions.`,
            provider: {
              "@type": "EducationalOrganization",
              name: "MCQ360",
              sameAs: baseUrl,
            },
            syllabusSections: ["Biology", "Chemistry", "Physics", "English"],
            educationalCredentialAwarded: "NUMS MDCAT Preparation Certificate",
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Online",
              courseWorkload: "PT85H",
              startDate: `${currentYear}-01-01`,
            },
          }),
        }}
      />
    </div>
  );
}
