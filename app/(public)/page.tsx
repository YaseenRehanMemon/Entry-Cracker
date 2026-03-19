import type { Metadata } from "next";
import Link from "next/link";
import LandingNav from "@/components/layout/LandingNav";
import DemoMcq from "@/components/landing/DemoMcq";
import BookMarquee from "@/components/landing/BookMarquee";
import { Rocket, Sparkles, Users, BookOpen, Trophy, LayoutDashboard, Target, Brain } from "lucide-react";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Logo from "@/components/ui/Logo";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: {
      default: "MCQ360 - Pakistan's Best MDCAT & ECAT MCQ Practice Platform",
      template: "%s | MCQ360",
    },
    description:
      `Practice 16,000+ MCQs from KIPS, STEP, Stars & Dogar books for MDCAT, ECAT, NUST & NUMS ${currentYear}. Chapter-wise practice, instant feedback, AI explanations. Join 1,250+ students preparing smarter.`,
    keywords: [
      "MDCAT preparation",
      "ECAT preparation",
      "MCQ practice",
      "entry test pakistan",
      "medical entry test",
      "engineering entry test",
      "NUST NET",
      "NUMS MDCAT",
      "chapter wise MCQs",
      "past papers MCQs",
      "KIPS books",
      "STEP books",
      "Stars Academy",
      "Dogar books",
      "online MCQ test",
      "free MCQ practice",
    ],
    openGraph: {
      title: "MCQ360 - MDCAT & ECAT MCQ Practice Platform",
      description: `16,000+ MCQs for MDCAT, ECAT, NUST & NUMS ${currentYear}. Chapter-wise practice with instant feedback and AI explanations.`,
      url: baseUrl,
      type: "website",
      locale: "en_PK",
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "MCQ360 - MDCAT & ECAT Preparation Platform",
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "MCQ360 - MDCAT & ECAT MCQ Practice",
      description: `16,000+ MCQs for MDCAT, ECAT, NUST & NUMS ${currentYear}.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: baseUrl,
    },
  };
}

const faqs = [
  {
    question: `What is MCQ360?`,
    answer:
      `MCQ360 is Pakistan's leading online MCQ practice platform for entry test preparation. We offer 16,000+ chapter-wise MCQs from top books like KIPS, STEP, Stars Academy, and Dogar Publishers for MDCAT, ECAT, NUST, and NUMS exams.`,
  },
  {
    question: `Is MCQ360 free to use?`,
    answer:
      `Yes! MCQ360 offers free practice with the first 2 chapters of each book. You can access hundreds of MCQs without any payment. For unlimited access to all 16,000+ MCQs, we offer affordable premium plans.`,
  },
  {
    question: `Which exams can I prepare for on MCQ360?`,
    answer:
      `MCQ360 covers all major Pakistani entry tests: MDCAT (Medical & Dental College Admission Test), ECAT (Engineering Colleges Admission Test), NUST NET (National University of Sciences and Technology Entry Test), and NUMS MDCAT (National University of Medical Sciences).`,
  },
  {
    question: `Are the MCQs from authentic sources?`,
    answer:
      `Yes! All MCQs on MCQ360 are from reputable entry test preparation books including KIPS, STEP, Stars Academy, and Dogar Publishers. We also include questions from past papers and update our database regularly.`,
  },
  {
    question: `How many MCQs are available on MCQ360?`,
    answer:
      `MCQ360 has over 16,000 MCQs covering Biology, Chemistry, Physics, Mathematics, and English. All questions are organized chapter-wise according to the FSc curriculum and entry test syllabi.`,
  },
  {
    question: `Can I track my progress on MCQ360?`,
    answer:
      `Yes! MCQ360 provides detailed analytics including accuracy rates, time taken per question, weak areas identification, and performance trends. You can also maintain a mistake book for targeted revision.`,
  },
  {
    question: `Does MCQ360 work on mobile devices?`,
    answer:
      `Absolutely! MCQ360 is fully responsive and works seamlessly on smartphones, tablets, and desktop computers. You can practice MCQs anywhere, anytime on any device.`,
  },
  {
    question: `How do I get started with MCQ360?`,
    answer:
      `Simply create a free account, browse the library to select your exam and subject, choose a book and chapter, and start practicing. Your first 2 chapters in each book are completely free!`,
  },
];

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  // Fetch real books for the marquee
  const books = await prisma.book.findMany({
    include: {
      subject: {
        include: {
          exam: true,
        },
      },
      chapters: {
        include: {
          _count: {
            select: { questions: true },
          },
        },
      },
    },
    take: 10,
  });

  const bookData = books.map((book) => ({
    id: book.id,
    name: book.name,
    exam: book.subject.exam.name,
    mcqs: book.chapters.reduce((sum, ch) => sum + ch._count.questions, 0),
  }));

  return (
    <div className="min-h-screen bg-surface-primary text-text-primary antialiased font-sans overflow-x-hidden">
      <LandingNav />

      {/* Hero Section */}
      <section className="relative pt-20 sm:pt-28 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-surface-primary" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23334155%22%20stroke-width%3D%220.5%22%20opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M0%200h40v40H0z%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-20 dark:opacity-30" />

        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          {/* Demo Section */}
          <div className="max-w-xl mx-auto">
            <div className="flex flex-col items-center mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-tertiary border border-border-default mb-6">
                <Sparkles className="h-3 w-3 text-accent" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Interactive Practice Demo</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4 tracking-tight text-text-primary">
                Try a Question Now
              </h2>
            </div>
            <DemoMcq />
          </div>
        </div>
      </section>

      {/* Main H1 Section */}
      <section className="py-16 border-y border-border-default">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-text-primary">
            Pakistan's Best{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-blue-600">
              MDCAT & ECAT
            </span>{" "}
            MCQ Practice Platform
          </h1>
          <p className="text-lg text-text-secondary max-w-3xl mx-auto mb-8">
            Prepare for MDCAT, ECAT, NUST & NUMS {currentYear} with 16,000+ chapter-wise MCQs
            from KIPS, STEP, Stars Academy & Dogar books. Practice online with instant feedback
            and AI-powered explanations.
          </p>
          
          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mt-12">
            {[
              { icon: BookOpen, value: "16,000+", label: "Real MCQs", desc: "From past papers & academies" },
              { icon: Users, value: "1,250+", label: "Active Students", desc: "Preparing for entry tests" },
              { icon: Target, value: "100%", label: "Syllabus Covered", desc: "FSc + Past Papers" },
              { icon: Trophy, value: "4", label: "Major Exams", desc: "MDCAT, ECAT, NUST, NUMS" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-surface-tertiary text-accent border border-border-default mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-4xl sm:text-5xl font-bold text-text-primary mb-2">{stat.value}</div>
                <div className="text-sm font-bold uppercase tracking-wider text-accent mb-1">{stat.label}</div>
                <div className="text-xs text-text-tertiary">{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Exam Grid */}
      <section className="py-20 bg-surface-tertiary/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Prepare for Your Exam</h2>
            <p className="text-text-secondary">Comprehensive MCQ practice for all major entry tests</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { name: "MDCAT", href: "/mdcat", desc: "Medical & Dental", mcqs: "16,000+ MCQs", color: "from-emerald-500 to-teal-600" },
              { name: "ECAT", href: "/ecat", desc: "Engineering", mcqs: "12,000+ MCQs", color: "from-blue-500 to-indigo-600" },
              { name: "NUST NET", href: "/nust", desc: "NUST Programs", mcqs: "10,000+ MCQs", color: "from-purple-500 to-pink-600" },
              { name: "NUMS", href: "/nums", desc: "Army Medical", mcqs: "8,000+ MCQs", color: "from-red-500 to-rose-600" },
            ].map((exam) => (
              <Link
                key={exam.name}
                href={exam.href}
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10"
              >
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${exam.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                <div className="relative">
                  <h3 className="text-xl font-bold text-text-primary mb-1">{exam.name}</h3>
                  <p className="text-sm text-text-tertiary mb-2">{exam.desc}</p>
                  <p className="text-lg font-bold text-accent mb-4">{exam.mcqs}</p>
                  <div className="inline-flex items-center text-sm font-semibold text-accent group-hover:translate-x-1 transition-transform">
                    Start Practice <Rocket className="h-4 w-4 ml-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Subject Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Practice by Subject</h2>
            <p className="text-text-secondary">Chapter-wise MCQs for all entry test subjects</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
            {[
              { name: "Biology", href: "/subjects/biology", mcqs: "8,000+", color: "from-emerald-500 to-teal-600" },
              { name: "Chemistry", href: "/subjects/chemistry", mcqs: "7,000+", color: "from-purple-500 to-pink-600" },
              { name: "Physics", href: "/subjects/physics", mcqs: "6,000+", color: "from-cyan-500 to-blue-600" },
              { name: "Math", href: "/subjects/mathematics", mcqs: "4,000+", color: "from-indigo-500 to-blue-600" },
              { name: "English", href: "/subjects/english", mcqs: "2,000+", color: "from-orange-500 to-red-600" },
            ].map((subject) => (
              <Link
                key={subject.name}
                href={subject.href}
                className="group relative p-6 rounded-2xl bg-surface-secondary border border-border-default hover:border-accent/50 transition-all duration-300 text-center"
              >
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${subject.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                <div className="relative">
                  <div className="text-3xl font-bold text-text-primary mb-1">{subject.mcqs}</div>
                  <div className="text-lg font-bold text-text-primary mb-2">{subject.name}</div>
                  <div className="text-xs text-text-tertiary mb-4">MCQs</div>
                  <div className="inline-flex items-center text-sm font-semibold text-accent group-hover:translate-x-1 transition-transform">
                    Practice <Brain className="h-4 w-4 ml-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Library Marquee */}
      <BookMarquee books={bookData} />

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6 text-text-primary">
            Ready to Start Your Journey?
          </h2>
          <p className="text-text-secondary text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of students from KIPS, STEP, and Stars Academy who are already preparing smarter.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {session ? (
              <Link
                href="/dashboard"
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-accent rounded-2xl hover:opacity-90 transition-all duration-300 shadow-md"
              >
                Go to Dashboard
                <LayoutDashboard className="h-5 w-5 ml-2 group-hover:scale-110 transition-transform" />
              </Link>
            ) : (
              <Link
                href="/register"
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-accent rounded-2xl hover:opacity-90 transition-all duration-300 shadow-md"
              >
                Get Started Free
                <Rocket className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
            <Link
              href="/library"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-text-primary bg-surface-secondary border border-border-default rounded-2xl hover:bg-surface-hover hover:border-border-strong transition-all shadow-sm"
            >
              Browse Library
            </Link>
          </div>
          {!session && (
            <p className="text-text-tertiary text-sm mt-6">
              No credit card required. First 2 chapters free.
            </p>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-surface-tertiary/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-text-primary">What Students Say</h2>
            <p className="text-text-secondary">Real results from real students</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: "MCQ360 is the best practicing app. It's far easier than carrying heavy books around, and the interface is so clean.",
                name: "Ahmed Khan",
                badge: "NUST CS 25",
                initial: "A",
                color: "bg-indigo-500",
              },
              {
                quote: "The AI explanations are a game changer. I finally understand the 'why' behind complex Physics problems. Scored 172/180!",
                name: "Fatima Ali",
                badge: `MDCAT ${currentYear - 1} Top Scorer`,
                initial: "F",
                color: "bg-emerald-500",
              },
              {
                quote: "The mistake book feature saved me so much time during revision. I solved 16,000+ MCQs without touching a single physical book.",
                name: "Bilal Sheikh",
                badge: `ECAT ${currentYear - 1} Aspirant`,
                initial: "B",
                color: "bg-blue-500",
              },
            ].map((t, i) => (
              <div key={i} className="group relative">
                <div className="relative p-8 rounded-2xl bg-surface-secondary border border-border-default hover:border-border-strong transition-all h-full flex flex-col shadow-sm">
                  <p className="text-text-secondary leading-relaxed mb-8 flex-grow">&ldquo;{t.quote}&rdquo;</p>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${t.color} flex items-center justify-center text-lg font-bold text-white shadow-sm`}>
                      {t.initial}
                    </div>
                    <div>
                      <div className="text-text-primary font-semibold">{t.name}</div>
                      <div className="text-sm text-text-tertiary">{t.badge}</div>
                    </div>
                  </div>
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
              Frequently Asked Questions
            </h2>
            <p className="text-text-secondary">
              Everything you need to know about MCQ360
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
              <span className="text-border-default">•</span>
              <Link href="/library" className="hover:text-text-primary transition-colors">Library</Link>
              <Link href="/pricing" className="hover:text-text-primary transition-colors">Pricing</Link>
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

      {/* JSON-LD WebApplication Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "MCQ360",
            "url": baseUrl,
            "description": `Pakistan's best MDCAT & ECAT MCQ practice platform with 16,000+ questions from top entry test books.`,
            "applicationCategory": "EducationalApplication",
            "operatingSystem": "Web",
            "browserRequirements": "Requires JavaScript",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "PKR",
              "availability": "https://schema.org/InStock",
            },
            "featureList": "Chapter-wise MCQs, Instant Feedback, AI Explanations, Progress Tracking, Mistake Book, Timed Practice",
            "audience": {
              "@type": "EducationalAudience",
              "educationalRole": "student",
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.8",
              "reviewCount": "250",
            },
          }),
        }}
      />
    </div>
  );
}
