import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import Link from "next/link";
import {
  Clock,
  CheckCircle,
  ArrowRight,
  Shield,
  Gift,
  Trophy,
  Target,
  BookOpen,
  Zap,
  Sparkles,
} from "lucide-react";
import LandingNav from "@/components/layout/LandingNav";
import PublicFooter from "@/components/layout/PublicFooter";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSiteSettings, resolveBundlePaymentDetails } from "@/lib/settings";
import { BUNDLE_TYPES } from "@/lib/constants";
import { getEffectiveBookPrice, getTotalQuestionCount } from "@/lib/catalog";
import MdcatBundleClient from "./MdcatBundleClient";
import WhatsAppFloatButton from "./WhatsAppFloatButton";

const baseUrl = "https://mcq360.com";

export const metadata: Metadata = {
  title: "MDCAT Grand Mock Test Bundle — 4 Full Papers + 4 KIPS Books FREE | MCQ360",
  description:
    "4 full-length MDCAT Grand Mock Tests (720 MCQs, real exam simulation) + 4 KIPS books included FREE. Bundle at Rs. 999 — save 64%. Individual mock tests also available at Rs. 499 each.",
  keywords: [
    "mdcat mock tests pakistan",
    "mdcat grand mock test bundle",
    "mdcat preparation 2026",
    "mdcat full length papers",
    "mdcat online mock test",
    "kips mdcat books bundle",
  ],
  openGraph: {
    title: "MDCAT Grand Mock Test Bundle — Save 64% | MCQ360",
    description:
      "4 full-length Grand Mock Tests + 4 KIPS books included FREE. One-time payment of Rs. 999. Start preparing today.",
    url: `${baseUrl}/mdcat`,
    type: "website",
    locale: "en_PK",
  },
};

const BUNDLE_SLUGS = [
  "kips-mdcat-biology",
  "kips-mdcat-chemistry",
  "kips-mdcat-physics",
  "kips-mdcat-english",
  "mcq360-mdcat-grand-mock-2-apprentices-gambit",
  "mcq360-mdcat-grand-mock-3-challengers-crucible",
  "mcq360-mdcat-grand-mock-4-conquerors-gauntlet",
  "mcq360-mdcat-grand-mock-5-champions-finale",
];

const MOCK_SPECS = {
  mcqs: 180,
  sections: "Bio · Chem · Phy · Eng · IQ",
  timer: "3-Hour Timer",
} as const;

const JOURNEY_ICONS = [BookOpen, Target, Zap, Trophy] as const;

const JOURNEY_ACCENTS = [
  "from-blue-500 to-indigo-600",
  "from-cyan-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-red-600",
] as const;

const JOURNEY_GLOW = [
  "shadow-blue-500/20",
  "shadow-cyan-500/20",
  "shadow-amber-500/20",
  "shadow-rose-500/20",
] as const;

function extractMockMeta(
  book: { name: string; slug?: string },
  index: number,
) {
  const numMatch = book.name.match(/Mock Test (\d)/);
  const mockNum = numMatch ? numMatch[1] : String(index + 2);
  const subtitleMatch = book.name.match(/—\s*(.+)$/);
  const subtitle = subtitleMatch ? subtitleMatch[1] : "";
  return { mockNum, subtitle };
}

export default async function MdcatLandingPage() {
  const session = await getServerSession(authOptions);
  const siteSettings = await getSiteSettings();
  const bankDetails = resolveBundlePaymentDetails(
    siteSettings,
    "MDCAT_KIPS_MOCK_BUNDLE",
  );

  const allBooks = await prisma.book.findMany({
    include: {
      subject: { include: { exam: true } },
      chapters: { include: { _count: { select: { questions: true } } } },
    },
  });

  const bundle = BUNDLE_TYPES.MDCAT_KIPS_MOCK_BUNDLE;

  const bundleBooks = allBooks.filter(
    (b) => b.slug && BUNDLE_SLUGS.includes(b.slug),
  );

  const kipsBooks = bundleBooks.filter((b) => b.slug?.startsWith("kips-"));
  const rawMocks = bundleBooks.filter((b) =>
    b.slug?.startsWith("mcq360-mdcat-grand-mock"),
  );

  const mockBooks = [...rawMocks].sort((a, b) => {
    const na = parseInt(a.slug?.match(/mock-(\d+)/)?.[1] || "0");
    const nb = parseInt(b.slug?.match(/mock-(\d+)/)?.[1] || "0");
    return na - nb;
  });

  const totalKipsQs = kipsBooks.reduce(
    (s, b) => s + getTotalQuestionCount(b),
    0,
  );

  const journey = mockBooks.map((b, i) => ({
    ...extractMockMeta(b, i),
    book: b,
    qCount: getTotalQuestionCount(b),
    step: i + 1,
  }));

  return (
    <div className="min-h-screen bg-surface-primary text-text-primary">
      <LandingNav />

      {/* ================================================================
          HERO — Dark, bold, sports/premium feel
          ================================================================ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#060B18] via-[#0B1424] to-surface-primary pt-24 pb-0 sm:pt-32">
        {/* Radial glow effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(59,130,246,0.18),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_50%_at_90%_80%,rgba(16,185,129,0.08),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_50%_at_10%_80%,rgba(245,158,11,0.06),transparent_60%)]" />

        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          {/* ---- Badge ---- */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 border border-amber-500/25 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-bold tracking-widest uppercase text-amber-400">
                Limited Bundle Offer
              </span>
            </div>
          </div>

          {/* ---- Headline ---- */}
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08] text-white">
              4 Grand Mock Tests.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400">
                One Complete MDCAT Simulation.
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
              From <strong className="text-gray-300">Apprentice</strong> to{" "}
              <strong className="text-gray-300">Champion</strong> — a
              progressive 720-MCQ journey that mirrors the real MDCAT. Plus, 4
              KIPS books included <span className="text-emerald-400 font-semibold">FREE</span>.
            </p>
          </div>

          {/* ---- Mock Test Journey — The Hero Product ---- */}
          <div className="mb-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {journey.map((item, i) => {
                const Icon = JOURNEY_ICONS[i];
                return (
                  <div
                    key={item.book.id}
                    className={`group relative rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-5 sm:p-6 transition-all duration-300 hover:bg-white/[0.07] hover:border-white/[0.15] hover:shadow-xl ${JOURNEY_GLOW[i]}`}
                  >
                    {/* Step badge — top right */}
                    <span className="absolute top-3 right-4 text-4xl sm:text-5xl font-black text-white/[0.06] select-none tabular-nums leading-none">
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {/* Icon */}
                    <div
                      className={`relative w-10 h-10 rounded-xl bg-gradient-to-br ${JOURNEY_ACCENTS[i]} flex items-center justify-center mb-4 shadow-lg`}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>

                    {/* Title */}
                    <div className="mb-3">
                      <p className="font-bold text-white text-sm leading-tight">
                        Mock Test {item.mockNum}
                      </p>
                      {item.subtitle && (
                        <p className="text-xs text-gray-400 font-medium mt-0.5">
                          {item.subtitle}
                        </p>
                      )}
                    </div>

                    {/* Specs */}
                    <div className="space-y-2 text-xs text-gray-500">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${JOURNEY_ACCENTS[i]}`} />
                        <span>{MOCK_SPECS.mcqs} MCQs</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${JOURNEY_ACCENTS[i]}`} />
                        <span>{MOCK_SPECS.sections}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${JOURNEY_ACCENTS[i]}`} />
                        <span>{MOCK_SPECS.timer}</span>
                      </div>
                    </div>

                    {/* Progress bar hint */}
                    <div className="mt-4 h-1 rounded-full bg-white/[0.05] overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${JOURNEY_ACCENTS[i]} rounded-full transition-all duration-500`}
                        style={{ width: `${(i + 1) * 25}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ---- Pricing + CTA ---- */}
          <div className="text-center pb-16 sm:pb-20">
            <div className="flex items-center justify-center gap-3 sm:gap-4 mb-5 flex-wrap">
              <span className="text-5xl sm:text-6xl font-black text-white tabular-nums">
                Rs. 999
              </span>
              <span className="text-xl sm:text-2xl text-gray-500 line-through tabular-nums">
                Rs. 2,792
              </span>
              <div className="rounded-full bg-emerald-500/15 border border-emerald-500/25 px-3 py-1">
                <span className="text-sm font-black text-emerald-400">
                  Save 64%
                </span>
              </div>
            </div>

            <div className="flex justify-center mb-5">
              <MdcatBundleClient
                bundleType="MDCAT_KIPS_MOCK_BUNDLE"
                price={bundle.price}
                isLoggedIn={Boolean(session?.user)}
                bankDetails={bankDetails}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-gray-500">
              {[
                "One-time payment",
                "Lifetime access",
                "Instant activation",
              ].map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5"
                >
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          FREE BONUSES — KIPS Books positioned as gifts
          ================================================================ */}
      <section className="py-16 sm:py-20 border-t border-border-default bg-surface-tertiary/50">
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 mb-4">
              <Gift className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-bold tracking-wide uppercase text-emerald-600">
                Free Bonuses Included
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
              4 KIPS Books —{" "}
              <span className="text-emerald-600">Absolutely FREE</span>
            </h2>
            <p className="text-text-secondary max-w-xl mx-auto">
              When you buy the bundle, you get all 4 KIPS chapter-wise MDCAT
              books at no extra cost. That&apos;s{" "}
              <strong className="text-text-primary">
                {totalKipsQs.toLocaleString()}+ MCQs
              </strong>{" "}
              of additional practice.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {kipsBooks.map((b) => {
              const qCount = getTotalQuestionCount(b);
              const subject = b.name.replace("KIPS MDCAT ", "").replace(" MDCAT", "");
              return (
                <div
                  key={b.id}
                  className="relative rounded-2xl border border-border-default bg-surface-secondary p-5 hover:border-emerald-500/30 hover:shadow-lg transition-all duration-300"
                >
                  {/* FREE badge */}
                  <span className="absolute -top-2 -right-2 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md">
                    FREE
                  </span>

                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-3">
                    <BookOpen className="h-4.5 w-4.5 text-emerald-600" />
                  </div>
                  <p className="font-bold text-text-primary text-sm mb-1">
                    {subject}
                  </p>
                  <p className="text-xs text-text-tertiary">
                    {b.chapters.length} chapters · {qCount.toLocaleString()} MCQs
                  </p>
                  <p className="mt-2 text-xs text-text-tertiary line-through">
                    Rs. {getEffectiveBookPrice(b)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          INDIVIDUAL MOCK TESTS — Single purchase cards
          ================================================================ */}
      <section id="buy-individual" className="py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
              Prefer a Single Mock Test?
            </h2>
            <p className="text-text-secondary max-w-xl mx-auto">
              Each Grand Mock Test is available individually at{" "}
              <strong className="text-text-primary">Rs. 499</strong>. 180 MCQs,
              5 sections, full 3-hour exam simulation — just like the real
              MDCAT.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mockBooks.map((b, i) => {
              const meta = extractMockMeta(b, i);
              const qCount = getTotalQuestionCount(b);
              const price = getEffectiveBookPrice(b);
              return (
                <div
                  key={b.id}
                  className="group rounded-2xl border border-border-default bg-surface-secondary p-6 flex flex-col hover:border-accent/40 hover:shadow-xl transition-all duration-300"
                >
                  {/* Mock number badge */}
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                    <span className="text-lg font-black text-accent">
                      {meta.mockNum}
                    </span>
                  </div>

                  <p className="font-bold text-text-primary mb-0.5">
                    Grand Mock Test {meta.mockNum}
                  </p>
                  {meta.subtitle && (
                    <p className="text-xs text-text-tertiary font-medium mb-3">
                      {meta.subtitle}
                    </p>
                  )}

                  <div className="space-y-1.5 mb-4 text-sm text-text-secondary flex-1">
                    <p>
                      <strong className="text-text-primary">{qCount}</strong>{" "}
                      MCQs
                    </p>
                    <p>5 sections (Bio · Chem · Phy · Eng · IQ)</p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-text-tertiary" />
                      3-hour timer
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-2xl font-black text-text-primary tabular-nums">
                      Rs. {price}
                    </span>
                  </div>

                  <Link
                    href={`/mock-tests/${b.id}`}
                    className="inline-flex items-center justify-center w-full rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white hover:bg-accent-hover transition-colors shadow-md shadow-accent/15"
                  >
                    View Details
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Upsell */}
          <div className="mt-10 text-center">
            <p className="text-sm text-text-tertiary">
              Buying all 4 individually would cost{" "}
              <span className="line-through">
                Rs.{" "}
                {mockBooks
                  .reduce((s, b) => s + getEffectiveBookPrice(b), 0)
                  .toLocaleString()}
              </span>
              .{" "}
              <span className="text-text-primary font-semibold">
                Get the bundle for just Rs. 999 and save big.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================
          FINAL CTA — Guarantee + close
          ================================================================ */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-accent/[0.06] to-blue-600/[0.04] border-t border-border-default">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 mb-6">
            <Shield className="h-7 w-7 text-accent" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">
            Everything You Need to Ace MDCAT.
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-lg mx-auto">
            4 full-length mock tests + 4 KIPS books. One payment, lifetime
            access, zero recurring fees.
          </p>

          <MdcatBundleClient
            bundleType="MDCAT_KIPS_MOCK_BUNDLE"
            price={bundle.price}
            isLoggedIn={Boolean(session?.user)}
            bankDetails={bankDetails}
            variant="secondary"
          />

          <p className="mt-5 text-xs text-text-tertiary">
            Secure payment via JazzCash, EasyPaisa, or bank transfer.
          </p>
        </div>
      </section>

      <WhatsAppFloatButton />
      <PublicFooter />
    </div>
  );
}
