import type { Metadata } from "next";
import LandingNav from "@/components/layout/LandingNav";
import DemoMcq from "@/components/landing/DemoMcq";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { GOAL_EXTRA_BOOK_SLUGS } from "@/lib/catalog";
import PublicFooter from "@/components/layout/PublicFooter";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen, Library } from "lucide-react";

const baseUrl = "https://mcq360.com";
const currentYear = 2026;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: {
      default: "MCQ360 - Pakistan's Best MDCAT & ECAT MCQ Practice Platform",
      template: "%s | MCQ360",
    },
    description:
      `Practice MCQs from KIPS, STEP, Stars & Dogar books for MDCAT & ECAT ${currentYear}. Chapter-wise practice, instant feedback, AI explanations.`,
    keywords: [
      "MDCAT preparation",
      "ECAT preparation",
      "MCQ practice",
      "entry test pakistan",
      "medical entry test",
      "engineering entry test",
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
      description: `MCQs for MDCAT & ECAT ${currentYear}. Chapter-wise practice with instant feedback and AI explanations.`,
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
      description: `MCQs for MDCAT & ECAT ${currentYear}.`,
      images: [`${baseUrl}/og-image.png`],
    },
    alternates: {
      canonical: baseUrl,
    },
  };
}

const formatCount = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString();

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    redirect("/dashboard");
  }
  const [totalQuestions, demoBooks] = await Promise.all([
    prisma.question.count(),
    prisma.book.findMany({
      where: {
        chapters: {
          some: {
            isFreeDemo: true,
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        subject: {
          select: {
            name: true,
            exam: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
        chapters: {
          where: {
            isFreeDemo: true,
          },
          orderBy: {
            sortOrder: "asc",
          },
          select: {
            id: true,
            name: true,
            slug: true,
            _count: {
              select: {
                questions: true,
              },
            },
          },
        },
      },
      orderBy: [
        { subject: { exam: { name: "asc" } } },
        { subject: { name: "asc" } },
        { name: "asc" },
      ],
    }),
  ]);

  const demoSubjectMap = new Map<
    string,
    {
      key: string;
      examName: string;
      subjectName: string;
      label: string;
      chapters: {
        id: string;
        name: string;
        slug: string;
        bookId: string;
        bookName: string;
        questionCount: number;
      }[];
    }
  >();

  for (const book of demoBooks) {
    const chapters = book.chapters.map((chapter) => ({
      id: chapter.id,
      name: chapter.name,
      slug: chapter.slug,
      bookId: book.id,
      bookName: book.name,
      questionCount: chapter._count.questions,
    }));

    const addBookToExam = (examSlug: string, examName: string) => {
      const key = `${examSlug}:${book.subject.name}`;
      const existing = demoSubjectMap.get(key);

      if (existing) {
        existing.chapters.push(...chapters);
      } else {
        demoSubjectMap.set(key, {
          key,
          examName,
          subjectName: book.subject.name,
          label: `${examName} ${book.subject.name}`,
          chapters,
        });
      }
    };

    addBookToExam(book.subject.exam.slug, book.subject.exam.name);

    if (book.slug) {
      for (const [goal, extraSlugs] of Object.entries(GOAL_EXTRA_BOOK_SLUGS)) {
        if (extraSlugs.has(book.slug)) {
          const goalSlug = goal.toLowerCase();
          if (goalSlug !== book.subject.exam.slug) {
            addBookToExam(goalSlug, goal);
          }
        }
      }
    }
  }

  const demoSubjects = Array.from(demoSubjectMap.values())
    .map((subject) => ({
      ...subject,
      chapters: subject.chapters
        .sort((a, b) => {
          if (b.questionCount !== a.questionCount) return b.questionCount - a.questionCount;
          return a.name.localeCompare(b.name);
        })
        .slice(0, 4),
    }))
    .filter((subject) => subject.chapters.length > 0)
    .sort((a, b) => a.label.localeCompare(b.label));

  const statPills = [
    { label: `${formatCount(totalQuestions)}+ MCQs` },
    { label: "MDCAT" },
    { label: "ECAT" },
    { label: "5 Subjects" },
  ];

  return (
    <div className="min-h-screen bg-dot-pattern text-text-primary antialiased font-sans overflow-x-hidden">
      <LandingNav />

      <section className="relative pt-20 sm:pt-28 pb-24">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center">
          <h1 className="text-display text-text-primary">
            Pakistan&apos;s MDCAT & ECAT MCQ Practice Platform
          </h1>
          <p className="text-body-lg text-text-secondary mt-4 max-w-2xl mx-auto">
            Chapter-wise MCQs from KIPS, STEP, Stars Academy & Dogar books.
            Practice with instant feedback and AI-powered explanations.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              href="/library"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-white font-semibold text-body hover:bg-accent-hover transition-colors shadow-md hover:shadow-lg"
            >
              <Library className="h-5 w-5" />
              Browse Library
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 glass-effect rounded-2xl border border-border-default/40 shadow-md p-5 sm:p-6">
            <DemoMcq subjects={demoSubjects} autoStartFirstChapter />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            {statPills.map((pill) => (
              <span
                key={pill.label}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-effect border border-border-default/30 text-body-sm font-medium text-text-secondary"
              >
                <BookOpen className="h-3.5 w-3.5" />
                {pill.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />

      {/* JSON-LD WebApplication Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "MCQ360",
            "url": baseUrl,
            "description": `Pakistan's MDCAT & ECAT MCQ practice platform with questions from top entry test books.`,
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
          }),
        }}
      />
    </div>
  );
}
