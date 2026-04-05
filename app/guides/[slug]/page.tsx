import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";
import { getPublicGuide, PUBLIC_GUIDES } from "@/lib/public-guides";

const baseUrl = "https://mcq360.com";

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PUBLIC_GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getPublicGuide(slug);
  if (!guide) {
    return { title: "Guide Not Found" };
  }

  return {
    title: guide.title,
    description: guide.description,
    alternates: {
      canonical: `${baseUrl}/guides/${guide.slug}`,
    },
  };
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getPublicGuide(slug);

  if (!guide) notFound();

  const relatedGuides = PUBLIC_GUIDES.filter((item) => item.slug !== guide.slug)
    .filter((item) => item.examFocus === guide.examFocus || guide.examFocus === "All Entry Tests" || item.examFocus === "All Entry Tests")
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />
      <main className="max-w-4xl mx-auto px-5 sm:px-6 pt-20 sm:pt-28 pb-20 space-y-10">
        <section className="space-y-4">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent">{guide.eyebrow}</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">{guide.title}</h1>
          <p className="text-lg text-text-secondary leading-relaxed">{guide.description}</p>
          <div className="flex flex-wrap gap-4 text-sm text-text-tertiary">
            <span>{guide.examFocus}</span>
            <span>•</span>
            <span>{guide.readingTime}</span>
          </div>
        </section>

        {guide.sections.map((section) => (
          <section key={section.title} className="rounded-3xl border border-border-default bg-surface-secondary p-8 space-y-4">
            <h2 className="text-2xl font-bold">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-text-secondary leading-relaxed">
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        {relatedGuides.length > 0 ? (
          <section className="rounded-3xl border border-border-default bg-surface-secondary p-8 space-y-5">
            <h2 className="text-2xl font-bold">Related guides</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {relatedGuides.map((item) => (
                <Link
                  key={item.slug}
                  href={`/guides/${item.slug}`}
                  className="rounded-2xl border border-border-default bg-surface-primary p-5 hover:border-border-strong transition-colors"
                >
                  <h3 className="font-bold leading-snug">{item.title}</h3>
                  <p className="mt-2 text-sm text-text-tertiary">{item.readingTime}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <PublicFooter />
    </div>
  );
}
