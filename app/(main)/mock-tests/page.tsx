import type { Metadata } from "next";
import Image from "next/image";
import { getServerSession } from "next-auth";
import Link from "next/link";
import {
  Clock3,
  Coins,
  Lock,
  ScrollText,
  ShieldCheck,
  Beaker,
  Activity,
} from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getCachedBooksForMockTests } from "@/lib/cached-queries";
import { getEffectiveBookPrice, getTotalQuestionCount } from "@/lib/catalog";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

export const metadata: Metadata = { title: "Mock Tests | MCQ360" };

const EXAM_BRANDING: Record<
  string,
  { label: string; gradient: string; glow: string; badgeClass: string; logo: string }
> = {
  MDCAT: {
    label: "MDCAT",
    gradient: "bg-[linear-gradient(180deg,#0d1a2d_0%,#122036_100%)]",
    glow: "bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.26),transparent_70%)]",
    badgeClass: "bg-[#2563EB] text-white",
    logo: "/mdcat.png",
  },
  NET: {
    label: "NUST",
    gradient: "bg-[linear-gradient(180deg,#1d2d56_0%,#1b2749_100%)]",
    glow: "bg-[radial-gradient(circle_at_top,rgba(80,126,255,0.26),transparent_70%)]",
    badgeClass: "bg-[#3156d3] text-white",
    logo: "/Nust.png",
  },
};

function getPaperLabel(name: string, examName: string, index: number) {
  if (examName === "MDCAT") return `MDCAT Mock Test ${Math.max(index, 0) + 1}`;

  const nustMatch = name.match(/FLP\s*(\d+)/i);
  if (nustMatch) return `NET Engineering ${nustMatch[1]}`;
  return name.replace(/MCQ360 MDCAT /, "");
}

function getExamName(book: { subject: { exam: { name: string } } }) {
  return book.subject.exam.name;
}

export default async function MockTestsPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const [books, accessibleIds] = await Promise.all([
    getCachedBooksForMockTests(),
    userId
      ? getUserAccessibleBookIds(userId, session.user.role)
      : Promise.resolve(new Set<string>()),
  ]);

  const mdcatMockIds = books
    .filter((book) => getExamName(book) === "MDCAT")
    .sort((a, b) => {
      const na = parseInt(a.slug?.match(/mock-(\d+)/)?.[1] || "0");
      const nb = parseInt(b.slug?.match(/mock-(\d+)/)?.[1] || "0");
      return na - nb;
    })
    .map((book) => book.id);

  const cards = books.map((book) => {
    const unlocked = accessibleIds.has(book.id);
    const examName = getExamName(book);
    return {
      ...book,
      unlocked,
      displayName: getPaperLabel(book.name, examName, mdcatMockIds.indexOf(book.id)),
      totalQuestions: getTotalQuestionCount(book),
      displayPrice: getEffectiveBookPrice(book),
      examName,
    };
  });

  const groupedByExam = new Map<string, typeof cards>();
  for (const card of cards) {
    const key = card.examName;
    if (!groupedByExam.has(key)) groupedByExam.set(key, []);
    groupedByExam.get(key)!.push(card);
  }

  const unlockedCount = cards.filter((card) => card.unlocked).length;

  const sections = Array.from(groupedByExam.entries()).sort(([a], [b]) => {
    if (a === "MDCAT") return 1;
    if (b === "MDCAT") return -1;
    return a.localeCompare(b);
  });

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[2rem] font-black tracking-[-0.03em] text-text-primary">
              Mock Tests
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-text-secondary">
              Full-length papers for serious timed practice. Real exam simulation with timer, section breakdown, and post-test review.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge className="bg-accent text-white">{cards.length} Papers</Badge>
            <Badge className="bg-[#1b6b9c] text-white">{unlockedCount} Unlocked</Badge>
          </div>
        </div>
      </section>

      {sections.map(([examName, sectionCards]) => {
        const branding = EXAM_BRANDING[examName] ?? EXAM_BRANDING.NET;
        return (
          <div key={examName} className="space-y-5">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-black text-text-primary">{branding.label}</h2>
              <span className="text-sm text-text-tertiary">{sectionCards.length} papers</span>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {sectionCards.map((book) => (
                <div
                  key={book.id}
                  className="overflow-hidden rounded-[26px] border border-border-default bg-white shadow-[0_20px_60px_rgba(148,163,184,0.18)] dark:border-[#24355f] dark:bg-[#162340] dark:shadow-[0_20px_60px_rgba(9,16,34,0.26)]"
                >
                  <div
                    className={`relative flex min-h-[220px] items-center justify-center overflow-hidden ${branding.gradient}`}
                  >
                    <div className={`absolute inset-x-0 top-0 h-24 ${branding.glow}`} />
                    {branding.logo ? (
                      <Image
                        src={branding.logo}
                        alt={branding.label}
                        width={200}
                        height={200}
                        className="h-40 w-40 object-contain opacity-90 drop-shadow-[0_12px_26px_rgba(0,0,0,0.25)]"
                      />
                    ) : (
                      <div className="flex items-center gap-4">
                        <Beaker className="h-20 w-20 text-white/30" />
                        <Activity className="h-20 w-20 text-white/30" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 bg-white px-6 py-5 text-text-primary dark:bg-[#162340] dark:text-white">
                    <div>
                      <h3 className="text-[1.2rem] font-black tracking-[-0.02em] text-text-primary dark:text-white leading-tight">
                        {book.displayName}
                      </h3>
                      <p className="mt-2 text-sm text-text-secondary dark:text-white/70">
                        {examName === "MDCAT"
                          ? "MDCAT-style full-length mock with 5 sections and post-test review."
                          : "NET-style full-length paper with fixed order and post-test review."}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge className={branding.badgeClass}>{branding.label}</Badge>
                      <Badge className="bg-[#1e6b96] text-white">
                        <Clock3 className="h-3 w-3" />
                        180 mins
                      </Badge>
                      <Badge className="bg-[#8a4a1e] text-white">
                        <ScrollText className="h-3 w-3" />
                        {book.totalQuestions} MCQs
                      </Badge>
                      <Badge className="bg-accent text-white">
                        <Coins className="h-3 w-3" />
                        Rs. {book.displayPrice}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="text-xs uppercase tracking-[0.18em] text-text-tertiary dark:text-white/45">
                        {book.unlocked ? "Ready to attempt" : "Purchase required"}
                      </div>
                      <Link href={`/mock-tests/${book.id}`}>
                        <Button className="rounded-xl bg-accent px-5 text-white hover:opacity-90 transition-all">
                          {book.unlocked ? (
                            <>
                              <ShieldCheck className="h-4 w-4" />
                              Open
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4" />
                              {userId ? "Unlock" : "View"}
                            </>
                          )}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
