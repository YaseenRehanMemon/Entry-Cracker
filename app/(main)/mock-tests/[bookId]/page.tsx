import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookOpen, Clock3, Lock, ShieldCheck } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import StartFlpButton from "@/components/mock-tests/StartFlpButton";
import DirectPurchaseSection from "@/components/purchase/DirectPurchaseSection";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";
import { getEffectiveBookPrice, getTotalQuestionCount } from "@/lib/catalog";
import { getFlpBook, isFlpBookLike } from "@/lib/flps";
import { getSiteSettings, resolvePaymentDetails } from "@/lib/settings";

interface FlpDetailPageProps {
  params: Promise<{ bookId: string }>;
}

function getDisplayBookName(book: { name: string; slug?: string | null; subject: { exam: { name: string } } }) {
  if (book.subject.exam.name !== "MDCAT") return book.name;

  const mockNum = book.slug?.match(/mock-(\d+)/)?.[1];
  if (!mockNum) return "MDCAT Mock Test";

  const displayNum = Number(mockNum) > 1 ? Number(mockNum) - 1 : Number(mockNum);
  return `MDCAT Mock Test ${displayNum}`;
}

export async function generateMetadata({
  params,
}: FlpDetailPageProps): Promise<Metadata> {
  const { bookId } = await params;
  const book = await getFlpBook(bookId);

  if (!book || !isFlpBookLike(book)) {
    return { title: "Mock Test Not Found | MCQ360" };
  }

  const displayName = getDisplayBookName(book);

  return {
    title: `${displayName} | Mock Tests | MCQ360`,
    description: `${displayName} full-length paper with ${getTotalQuestionCount(book)} questions.`,
  };
}

export default async function FlpDetailPage({ params }: FlpDetailPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { bookId } = await params;
  const book = await getFlpBook(bookId);
  if (!book || !isFlpBookLike(book)) notFound();

  const userId = session.user.id;
  const role = session.user.role;
  const hasAccess = await hasBookAccess(userId, role, bookId);

  const [activeSession, recentAttempts] = await Promise.all([
    prisma.flpSession.findFirst({
      where: { userId, bookId, status: "IN_PROGRESS" },
      orderBy: { startedAt: "desc" },
      select: { id: true, startedAt: true, totalQuestions: true },
    }),
    prisma.flpSession.findMany({
      where: { userId, bookId, status: "COMPLETED" },
      orderBy: { submittedAt: "desc" },
      take: 5,
      select: { id: true, score: true, submittedAt: true, totalQuestions: true },
    }),
  ]);

  const totalQuestions = getTotalQuestionCount(book);
  const displayPrice = getEffectiveBookPrice(book);
  const displayName = getDisplayBookName(book);
  const siteSettings = await getSiteSettings();
  const paymentDetails = resolvePaymentDetails(siteSettings, book);

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-caption" aria-label="Breadcrumb">
        <Link href="/mock-tests" className="text-text-secondary hover:text-text-primary transition-colors">
          Mock Tests
        </Link>
        <span className="text-text-tertiary" aria-hidden="true">/</span>
        <span className="text-text-primary font-medium">{displayName}</span>
      </nav>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="accent">{book.subject.exam.name}</Badge>
            <Badge variant="secondary">{book.subject.name}</Badge>
            <Badge variant={hasAccess ? "success" : "warning"} dot>
              {hasAccess ? "Unlocked" : "Paid"}
            </Badge>
          </div>
          <div>
            <h1 className="text-h1 text-text-primary">{displayName}</h1>
            <p className="mt-2 max-w-3xl text-body text-text-secondary">
              Fixed-order full-length paper built for realistic timed practice and
              post-test review.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "TOTAL MCQs", value: totalQuestions.toLocaleString() },
          { label: "DURATION", value: "3 Hours" },
          { label: "SECTIONS", value: book.chapters.length.toString() },
          { label: "PRICE", value: `Rs. ${displayPrice.toLocaleString()}` },
        ].map((stat) => (
          <div key={stat.label} className="bg-surface-secondary rounded-lg p-4 border border-border-default border-l-[4px] border-accent shadow-sm">
            <p className="text-[10px] font-bold tracking-wider text-text-tertiary uppercase">{stat.label}</p>
            <p className="text-2xl font-black text-text-primary mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr,1fr] gap-6">
        <Card className="rounded-2xl p-5">
          <h2 className="text-h3 text-text-primary">Paper Structure</h2>
          <div className="mt-4 space-y-3">
            {book.chapters.map((chapter) => (
              <div
                key={chapter.id}
                className="flex items-center justify-between rounded-xl border border-border-default px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="h-4 w-4 text-accent" />
                  <span className="text-body font-medium text-text-primary">
                    {chapter.name}
                  </span>
                </div>
                <Badge variant="outline">{chapter._count.questions} Qs</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="rounded-2xl p-5">
          <h2 className="text-h3 text-text-primary">Attempt Access</h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3 text-body text-text-secondary">
              {hasAccess ? (
                <ShieldCheck className="h-5 w-5 text-success mt-0.5" />
              ) : (
                <Lock className="h-5 w-5 text-warning mt-0.5" />
              )}
              <div>
                <p className="font-medium text-text-primary">
                  {hasAccess ? "Access available" : "Purchase required"}
                </p>
                <p className="mt-1">
                  {hasAccess
                    ? "You can start or resume this paper now."
                    : `This FLP is locked until you purchase access for Rs. ${displayPrice.toLocaleString()}.`}
                </p>
              </div>
            </div>

            {hasAccess ? (
              <StartFlpButton bookId={bookId} activeSessionId={activeSession?.id} />
            ) : (
              <div className="space-y-3">
                <DirectPurchaseSection
                  bookId={bookId}
                  bookName={displayName}
                  price={displayPrice}
                  type="flp"
                  isLoggedIn={Boolean(session?.user)}
                  bankDetails={paymentDetails}
                  showAddToCart
                  addToCartUrl={`/library?bookIds=${bookId}`}
                />
                <p className="text-caption text-text-tertiary">
                  Click Unlock FLP to purchase directly, or Add to Cart to bundle with other books.
                </p>
              </div>
            )}

            {activeSession && (
              <div className="rounded-xl border border-border-default bg-surface-primary/70 px-4 py-3 text-body-sm text-text-secondary">
                <div className="flex items-center gap-2 text-text-primary font-medium">
                  <Clock3 className="h-4 w-4 text-accent" />
                  In-progress attempt found
                </div>
                <p className="mt-1">
                  Started on {new Date(activeSession.startedAt).toLocaleString("en-US")}
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {recentAttempts.length > 0 && (
        <Card className="rounded-2xl p-5">
          <h2 className="text-h3 text-text-primary">Your Recent Attempts</h2>
          <div className="mt-4 space-y-3">
            {recentAttempts.map((attempt) => (
              <Link
                key={attempt.id}
                href={`/mock-tests/${bookId}/results/${attempt.id}`}
                className="flex items-center justify-between rounded-xl border border-border-default px-4 py-3 hover:bg-surface-hover transition-colors"
              >
                <div>
                  <p className="text-body font-medium text-text-primary">
                    {attempt.totalQuestions} Questions
                  </p>
                  <p className="text-caption text-text-tertiary">
                    {attempt.submittedAt?.toLocaleString("en-US")}
                  </p>
                </div>
                <Badge
                  variant={
                    (attempt.score ?? 0) >= 70
                      ? "success"
                      : (attempt.score ?? 0) >= 50
                        ? "warning"
                        : "error"
                  }
                >
                  {attempt.score ?? 0}%
                </Badge>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
