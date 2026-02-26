import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import { ArrowRight, BookOpen, Target, CheckCircle2, XCircle } from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const [totalAttempts, correctAttempts, recentAttempts, chaptersAttempted] =
    await Promise.all([
      prisma.userAttempt.count({ where: { userId } }),
      prisma.userAttempt.count({ where: { userId, isCorrect: true } }),
      prisma.userAttempt.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          question: {
            include: { chapter: { include: { book: true } } },
          },
        },
      }),
      prisma.userAttempt.findMany({
        where: { userId },
        select: { question: { select: { chapterId: true } } },
        distinct: ["questionId"],
      }),
    ]);

  const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
  const uniqueChapters = new Set(chaptersAttempted.map((a) => a.question.chapterId)).size;

  const firstName = session.user.name?.split(" ")[0] || "Student";

  const stats = [
    { icon: BookOpen, value: totalAttempts.toLocaleString(), label: "Solved" },
    { icon: Target, value: `${accuracy}%`, label: "Accuracy" },
    { icon: CheckCircle2, value: uniqueChapters.toString(), label: "Chapters" },
    { icon: XCircle, value: correctAttempts.toLocaleString(), label: "Correct" },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-h1 text-text-primary">Good to see you, {firstName}</h1>
        <p className="text-body text-text-secondary mt-1">
          You&apos;ve solved {totalAttempts} questions total
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <Card key={s.label} compact>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[8px] bg-accent-subtle flex items-center justify-center shrink-0">
                <s.icon className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="text-h2 text-text-primary leading-none">{s.value}</p>
                <p className="text-caption text-text-tertiary mt-0.5">{s.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Continue */}
      {recentAttempts.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-3">Continue where you left off</h2>
          <Card interactive>
            <Link
              href={`/books/${recentAttempts[0].question.chapter.bookId}/chapters/${recentAttempts[0].question.chapterId}/practice`}
              className="flex items-center justify-between"
            >
              <div>
                <p className="text-body font-medium text-text-primary">
                  {recentAttempts[0].question.chapter.book.name}
                </p>
                <p className="text-body-sm text-text-secondary">
                  {recentAttempts[0].question.chapter.name} &middot; Practice Mode
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-accent shrink-0" />
            </Link>
          </Card>
        </div>
      )}

      {/* Recent Activity */}
      {recentAttempts.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-3">Recent Activity</h2>
          <Card>
            <div className="divide-y divide-border-default">
              {recentAttempts.map((a) => (
                <div key={a.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div
                    className={`w-2 h-2 rounded-full shrink-0 ${a.isCorrect ? "bg-success" : "bg-error"}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-body-sm text-text-primary truncate">
                      {a.question.chapter.book.name} &middot; {a.question.chapter.name}
                    </p>
                  </div>
                  <span
                    className={`text-caption font-medium ${a.isCorrect ? "text-success" : "text-error"}`}
                  >
                    {a.isCorrect ? "Correct" : "Wrong"}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {totalAttempts === 0 && (
        <Card className="text-center py-12">
          <BookOpen className="h-12 w-12 text-text-tertiary mx-auto mb-3" strokeWidth={1.5} />
          <h3 className="text-h3 text-text-primary mb-1">Welcome to EntryCracker</h3>
          <p className="text-body text-text-secondary mb-4">
            Start by picking a book from the Library.
          </p>
          <Link
            href="/library"
            className="inline-flex items-center gap-2 h-10 px-5 text-sm font-medium bg-accent text-text-inverse rounded-[10px] hover:bg-accent-hover transition-colors"
          >
            Go to Library <ArrowRight className="h-4 w-4" />
          </Link>
        </Card>
      )}
    </div>
  );
}
