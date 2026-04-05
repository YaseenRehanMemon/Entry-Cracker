import type { Metadata } from "next";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";

const baseUrl = "https://mcq360.com";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read the MCQ360 privacy policy covering account data, session data, purchases, analytics, and platform communications.",
  alternates: {
    canonical: `${baseUrl}/privacy-policy`,
  },
};

const sections = [
  {
    title: "Information we collect",
    paragraphs: [
      "MCQ360 may collect account information such as name, email address, authentication data, and profile details when you create an account or sign in.",
      "The platform also stores product usage information required to run the service, including practice attempts, test sessions, purchases, progress data, device session records, and support-related communications.",
    ],
  },
  {
    title: "How we use information",
    paragraphs: [
      "We use collected information to provide access to the platform, authenticate users, process purchases, track progress, improve the learning experience, and maintain platform security.",
      "We may also use site activity data to understand product usage trends, improve content organization, and detect misuse or suspicious activity.",
    ],
  },
  {
    title: "Payments and purchase records",
    paragraphs: [
      "If you submit a purchase request, MCQ360 stores the payment proof and related purchase metadata needed to review and approve access.",
      "This information is used only for product operations, support, dispute handling, and access management.",
    ],
  },
  {
    title: "Cookies and sessions",
    paragraphs: [
      "MCQ360 uses cookies and session-related storage to keep users signed in, manage device sessions, support guest demo flows, and preserve important product state.",
      "These mechanisms are part of the platform's core functionality and help maintain a stable user experience.",
    ],
  },
  {
    title: "Third-party services",
    paragraphs: [
      "MCQ360 may rely on third-party services for infrastructure, authentication, analytics, or other platform functions. These services may process data as required to provide their functionality.",
      "Examples may include hosting providers, OAuth providers, analytics tools, and communication tools.",
    ],
  },
  {
    title: "Data retention",
    paragraphs: [
      "We retain account and activity information for as long as needed to operate the platform, support users, protect the service, and satisfy applicable legal or operational requirements.",
      "Retention periods may vary depending on the type of data and the purpose it serves inside the platform.",
    ],
  },
  {
    title: "Contact",
    paragraphs: [
      "If you have privacy-related questions, contact MCQ360 at support@mcq360.com.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />
      <main className="max-w-4xl mx-auto px-5 sm:px-6 pt-20 sm:pt-28 pb-20 space-y-8">
        <section className="space-y-4">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent">Privacy Policy</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">How MCQ360 handles user data</h1>
          <p className="text-lg text-text-secondary leading-relaxed">
            This page describes the general way MCQ360 handles user information, product activity,
            session data, and purchase-related records.
          </p>
        </section>

        {sections.map((section) => (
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
