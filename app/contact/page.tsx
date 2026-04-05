import type { Metadata } from "next";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/lib/constants";

const baseUrl = "https://mcq360.com";

export const metadata: Metadata = {
  title: "Contact MCQ360",
  description:
    "Contact MCQ360 for support, account help, purchase questions, and general platform inquiries.",
  alternates: {
    canonical: `${baseUrl}/contact`,
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />
      <main className="max-w-4xl mx-auto px-5 sm:px-6 pt-20 sm:pt-28 pb-20 space-y-10">
        <section className="space-y-4">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent">Contact</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Get in touch with MCQ360</h1>
          <p className="text-lg text-text-secondary leading-relaxed">
            If you need help with account access, purchases, book selection, or general platform questions,
            you can contact the MCQ360 support team through the channels below.
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 space-y-3">
            <h2 className="text-2xl font-bold">Email</h2>
            <p className="text-text-secondary">For general support and platform questions:</p>
            <a className="text-accent font-semibold" href="mailto:support@mcq360.com">
              support@mcq360.com
            </a>
          </div>

          <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 space-y-3">
            <h2 className="text-2xl font-bold">WhatsApp</h2>
            <p className="text-text-secondary">For quick support and purchase-related communication:</p>
            <a
              className="text-accent font-semibold"
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
            >
              {WHATSAPP_DISPLAY}
            </a>
          </div>
        </section>

        <section className="rounded-3xl border border-border-default bg-surface-secondary p-8 space-y-4">
          <h2 className="text-3xl font-bold">What to include when contacting support</h2>
          <ul className="list-disc pl-6 text-text-secondary space-y-2">
            <li>Your registered email address</li>
            <li>The page or feature where you are facing an issue</li>
            <li>A short description of the problem</li>
            <li>A screenshot if the issue is visual or payment-related</li>
          </ul>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
