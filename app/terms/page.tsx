import type { Metadata } from "next";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Read the MCQ360 terms covering user accounts, purchases, acceptable use, and general platform rules.",
  alternates: {
    canonical: `${baseUrl}/terms`,
  },
};

const termsSections = [
  {
    title: "Use of the platform",
    paragraphs: [
      "MCQ360 is intended for educational use. Users are responsible for using the platform lawfully and in a way that does not disrupt access for others.",
      "Misuse, abuse, unauthorized access attempts, or actions that interfere with platform operations may result in account restrictions or removal.",
    ],
  },
  {
    title: "Accounts",
    paragraphs: [
      "Users are responsible for maintaining the security of their account credentials and for the activity carried out through their account.",
      "MCQ360 may limit concurrent sessions or devices in order to maintain platform integrity and reduce misuse.",
    ],
  },
  {
    title: "Purchases and access",
    paragraphs: [
      "Paid access may be granted for books, bundles, or other offers based on the pricing and approval rules active on the platform.",
      "Purchase requests may require payment proof and are subject to review. Access may be time-bound or permanent depending on the offer and approval logic in use.",
    ],
  },
  {
    title: "Content and educational materials",
    paragraphs: [
      "The platform provides educational practice material, structured MCQ workflows, and related explanations or analytics tools. Content is provided for exam preparation purposes.",
      "MCQ360 may update, reorganize, add, or remove platform content, pricing, or features over time.",
    ],
  },
  {
    title: "Availability and changes",
    paragraphs: [
      "We aim to keep the platform available and functional, but uninterrupted access cannot be guaranteed. Maintenance, updates, or technical issues may affect availability.",
      "Features, prices, and platform structure may change without prior notice when required for product, operational, or business reasons.",
    ],
  },
  {
    title: "Support and contact",
    paragraphs: [
      "For platform support or purchase-related help, users can contact MCQ360 through the support channels listed on the contact page.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />
      <main className="max-w-4xl mx-auto px-5 sm:px-6 pt-20 sm:pt-28 pb-20 space-y-8">
        <section className="space-y-4">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent">Terms & Conditions</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">General rules for using MCQ360</h1>
          <p className="text-lg text-text-secondary leading-relaxed">
            These terms describe the broad rules around using the MCQ360 platform, maintaining an account,
            and accessing paid or free features.
          </p>
        </section>

        {termsSections.map((section) => (
          <section key={section.title} className="rounded-3xl border border-border-default bg-surface-secondary p-8 space-y-4">
            <h2 className="text-2xl font-bold">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-text-secondary leading-relaxed">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </main>
      <PublicFooter />
    </div>
  );
}
