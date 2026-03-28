import type { Metadata } from "next";
import Image from "next/image";
import { getServerSession } from "next-auth";
import Link from "next/link";
import {
  Building2,
  Clock3,
  Coins,
  Filter,
  Lock,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getCachedBooksForMockTests } from "@/lib/cached-queries";
import { getEffectiveBookPrice, getTotalQuestionCount } from "@/lib/catalog";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

export const metadata: Metadata = { title: "Mock Tests | MCQ360" };

function getPaperLabel(name: string) {
  const match = name.match(/FLP\s*(\d+)/i);
  if (match) return `NET Engineering ${match[1]}`;
  return name;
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

  const cards = books.map((book) => {
    const unlocked = accessibleIds.has(book.id);
    return {
      ...book,
      unlocked,
      displayName: getPaperLabel(book.name),
      totalQuestions: getTotalQuestionCount(book),
      displayPrice: getEffectiveBookPrice(book),
    };
  });

  const unlockedCount = cards.filter((card) => card.unlocked).length;

  return (
    <div className="space-y-8">
      <section className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[2rem] font-black tracking-[-0.03em] text-text-primary">Mock Tests</h1>
            <p className="mt-2 max-w-2xl text-sm text-text-secondary">
              Full-length papers for serious timed practice. Browse the papers openly, then sign in and unlock the ones you want to attempt.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge className="bg-[#3457d6] text-white">
              {cards.length} Papers
            </Badge>
            <Badge className="bg-[#1b6b9c] text-white">
              {unlockedCount} Unlocked
            </Badge>
          </div>
        </div>

        <div className="rounded-[24px] border border-border-default bg-surface-secondary px-4 py-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {["All Fields", "NUST", "2026", "All"].map((label, index) => (
                <div
                  key={label}
                  className={`flex h-11 items-center justify-between rounded-xl border px-4 text-sm font-medium ${
                    index === 3
                      ? "border-[#4166eb] bg-[#edf2ff] text-[#3156d3]"
                      : "border-border-default bg-white text-text-secondary"
                  }`}
                >
                  <span>{label}</span>
                  {index < 3 ? <Filter className="h-4 w-4 opacity-70" /> : null}
                </div>
              ))}
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl border border-border-default bg-[#f5f7fc] px-4 py-3 text-sm font-semibold text-text-primary">
              <Building2 className="h-4 w-4 text-[#3156d3]" />
              NUST
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {cards.map((book) => (
          <div
            key={book.id}
            className="overflow-hidden rounded-[26px] border border-[#d9e1f0] bg-white shadow-[0_20px_60px_rgba(148,163,184,0.24)] dark:border-[#24355f] dark:bg-[#162340] dark:shadow-[0_20px_60px_rgba(9,16,34,0.26)]"
          >
            <div className="relative flex min-h-[250px] items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#1d2d56_0%,#1b2749_100%)]">
              <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(80,126,255,0.26),transparent_70%)]" />
              <Image
                src="/Nust.png"
                alt="NUST"
                width={260}
                height={260}
                className="h-56 w-56 object-contain drop-shadow-[0_12px_26px_rgba(0,0,0,0.25)]"
              />
            </div>

            <div className="space-y-4 bg-white px-6 py-5 text-text-primary dark:bg-[#162340] dark:text-white">
              <div>
                <h2 className="text-[1.55rem] font-black tracking-[-0.03em] text-text-primary dark:text-white">
                  {book.displayName}
                </h2>
                <p className="mt-2 text-sm text-text-secondary dark:text-white/70">
                  NET-style full-length paper with fixed order and post-test review.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge className="bg-[#3156d3] text-white">ENG</Badge>
                <Badge className="bg-[#1e6b96] text-white">
                  <Clock3 className="h-3 w-3" />
                  180 mins
                </Badge>
                <Badge className="bg-[#8a4a1e] text-white">
                  <ScrollText className="h-3 w-3" />
                  {book.totalQuestions} MCQs
                </Badge>
                <Badge className="bg-[#325bb9] text-white">
                  <Coins className="h-3 w-3" />
                  Rs. {book.displayPrice}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="text-xs uppercase tracking-[0.18em] text-text-tertiary dark:text-white/45">
                  {book.unlocked ? "Ready to attempt" : "Purchase required"}
                </div>
                <Link href={`/mock-tests/${book.id}`}>
                  <Button className="rounded-xl bg-[#3a67f7] px-5 text-white hover:bg-[#2957eb]">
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
}
