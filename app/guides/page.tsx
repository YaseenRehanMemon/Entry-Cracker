import type { Metadata } from "next";
import Link from "next/link";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";
import { PUBLIC_GUIDES } from "@/lib/public-guides";

const baseUrl = "https://mcq360.com";

export const metadata: Metadata = {
  title: "Guides",
  description:
    "Public preparation guides for MDCAT, ECAT, NET, and structured chapter-wise MCQ practice.",
  alternates: {
    canonical: `${baseUrl}/guides`,
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />
      <main className="max-w-6xl mx-auto px-5 sm:px-6 pt-20 sm:pt-28 pb-20 space-y-12">
        <section className="max-w-3xl space-y-4">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent">Guides</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Public exam preparation guides</h1>
          <p className="text-lg text-text-secondary leading-relaxed">
            These guides are written to make the public side of MCQ360 more useful for students who
            want clear, practical preparation advice before they even start solving questions.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {PUBLIC_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="rounded-3xl border border-border-default bg-surface-secondary p-7 hover:border-border-strong hover:bg-surface-hover transition-colors"
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">{guide.eyebrow}</p>
              <h2 className="mt-3 text-2xl font-bold leading-tight">{guide.title}</h2>
              <p className="mt-4 text-text-secondary leading-relaxed">{guide.description}</p>
              <div className="mt-6 flex items-center justify-between text-sm text-text-tertiary">
                <span>{guide.examFocus}</span>
                <span>{guide.readingTime}</span>
              </div>
            </Link>
          ))}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
