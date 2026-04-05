import type { Metadata } from "next";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";

export const metadata: Metadata = {
  title: "About MCQ360",
  description:
    "Learn what MCQ360 is, who it is for, and how the platform helps Pakistani students prepare for MDCAT, ECAT, and NET with structured MCQ practice.",
  alternates: {
    canonical: `${baseUrl}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />
      <main className="max-w-4xl mx-auto px-5 sm:px-6 pt-20 sm:pt-28 pb-20 space-y-12">
        <section className="space-y-5">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent">About MCQ360</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">A cleaner way to practice entry-test MCQs</h1>
          <p className="text-lg leading-relaxed text-text-secondary">
            MCQ360 is built for Pakistani students preparing for exams like MDCAT, ECAT, and NET.
            The goal is simple: make MCQ practice more structured, more measurable, and easier to
            continue on any device.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border-default bg-surface-secondary p-6">
            <h2 className="text-2xl font-bold mb-3">What problem we are solving</h2>
            <p className="text-text-secondary leading-relaxed">
              Many students prepare from multiple physical books, random PDFs, and scattered notes.
              That usually creates inconsistent practice, poor revision, and weak visibility into
              what is actually improving.
            </p>
          </div>
          <div className="rounded-2xl border border-border-default bg-surface-secondary p-6">
            <h2 className="text-2xl font-bold mb-3">What MCQ360 focuses on</h2>
            <p className="text-text-secondary leading-relaxed">
              MCQ360 focuses on chapter-wise practice, mistake review, test simulation, mock tests,
              and tracked progress. The aim is to help students practice with more structure and less clutter.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-3xl font-bold">What students can do on the platform</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              "Practice chapter-wise MCQs from major entry-test books",
              "Get instant answer feedback and AI explanations",
              "Track weak chapters and wrong attempts",
              "Use timed test and mock-test flows",
              "Access books or bundles through a managed purchase flow",
              "Start with selected free demo chapters before upgrading",
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-border-default bg-surface-secondary p-5 text-text-secondary">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border-default bg-surface-secondary p-8">
          <h2 className="text-3xl font-bold mb-4">Who MCQ360 is for</h2>
          <p className="text-text-secondary leading-relaxed">
            MCQ360 is for students who want focused MCQ preparation instead of random solving. It is
            especially useful for students who need chapter-wise control, faster revision loops, and
            clearer visibility into where they are losing marks.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
