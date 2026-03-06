import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Library | EntryCracker" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { SUBJECT_COLORS } from "@/lib/constants";
import LibraryGrid from "@/components/library/LibraryGrid";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getCachedBooks } from "@/lib/cached-queries";
import { Play, ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function LibraryPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const role = session?.user?.role || "USER";
  const isAdmin = role === "ADMIN";

  const [books, accessibleIds, lastSession] = await Promise.all([
    getCachedBooks(),
    userId ? getUserAccessibleBookIds(userId, role) : Promise.resolve(new Set<string>()),
    userId 
      ? prisma.practiceSession.findFirst({
          where: { userId, isComplete: false },
          orderBy: { lastActiveAt: "desc" },
          include: { chapter: { include: { book: true } } }
        })
      : Promise.resolve(null),
  ]);

  // Get per-book attempt stats in a single query (only if logged in)
  let bookStatsMap = new Map<string, { attempted: number; accuracy: number | null }>();
  
  if (userId) {
    const bookStats = await prisma.$queryRaw<
      { bookId: string; attempted: bigint; correct: bigint; total: bigint }[]
    >`
      SELECT
        ch."bookId",
        COUNT(DISTINCT ua."questionId")               AS attempted,
        COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
        COUNT(*)                                       AS total
      FROM "UserAttempt" ua
      JOIN "Question" q  ON q.id  = ua."questionId"
      JOIN "Chapter"  ch ON ch.id = q."chapterId"
      WHERE ua."userId" = ${userId}
      GROUP BY ch."bookId"
    `;

    bookStatsMap = new Map(
      bookStats.map((r) => [
        r.bookId,
        {
          attempted: Number(r.attempted),
          accuracy: Number(r.total) > 0
            ? Math.round((Number(r.correct) / Number(r.total)) * 100)
            : null,
        },
      ])
    );
  }

  const bookData = books.map((b: (typeof books)[number]) => {
    const totalQuestions = b.chapters.reduce((sum: number, ch: { _count: { questions: number } }) => sum + ch._count.questions, 0);
    const hasAccess = isAdmin || accessibleIds.has(b.id);
    const hasFreeDemo = b.chapters.some((ch: { isFreeDemo: boolean }) => ch.isFreeDemo);
    const stats = bookStatsMap.get(b.id);

    return {
      id: b.id,
      name: b.name,
      subject: b.subject.name,
      exam: b.subject.exam.name,
      chapterCount: b.chapters.length,
      totalQuestions,
      hasAccess,
      hasFreeDemo,
      price: b.price,
      subjectColor: SUBJECT_COLORS[b.subject.name] || b.coverColor,
      attempted: stats?.attempted || 0,
      accuracy: stats?.accuracy ?? null,
    };
  });

  bookData.sort((a: { hasAccess: boolean; name: string }, b: { hasAccess: boolean; name: string }) => {
    if (a.hasAccess !== b.hasAccess) return a.hasAccess ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-text-primary tracking-tight">Library</h1>
          <p className="text-text-secondary mt-1">Select a subject to begin practicing</p>
        </div>
        <a
          href="/library/wrong-questions"
          className="text-body-sm font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-2"
        >
          View Mistakes <ArrowRight className="h-4 w-4" />
        </a>
      </div>

      {/* Global Resume Button — Direction B Style */}
      {lastSession && (
        <Link
          href={`/books/${lastSession.chapter.bookId}/chapters/${lastSession.chapterId}/practice`}
          className="flex items-center justify-between p-6 rounded-[2rem] bg-slate-900/40 border border-slate-800/50 hover:border-indigo-500/40 shadow-2xl shadow-black/20 transition-all group relative overflow-hidden"
        >
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>
          
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <Play className="h-6 w-6 fill-current" />
            </div>
            <div>
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Resume Last Session</p>
              <h3 className="text-xl font-black text-slate-100 mt-1">
                {lastSession.chapter.book.name}
              </h3>
              <div className="flex items-center gap-3 mt-1 text-slate-500 text-sm font-medium">
                <span>{lastSession.chapter.name.split(" - ")[0]}</span>
                <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                <span>Q {lastSession.currentIndex + 1} of {lastSession.totalQuestions}</span>
              </div>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full border border-slate-800 flex items-center justify-center text-slate-500 group-hover:border-indigo-500 group-hover:text-indigo-400 transition-all">
            <ArrowRight className="h-5 w-5" />
          </div>
        </Link>
      )}

      {!userId && (
        <div className="p-6 rounded-xl bg-gradient-to-r from-accent to-accent-hover text-white shadow-lg mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Unlock Full Access</h2>
              <p className="text-white/80 mt-1">Sign in to track your progress and unlock thousands of MCQs.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <a href="/login?callback=/library" className="px-5 py-2 bg-white text-accent rounded-lg font-bold text-sm hover:bg-slate-50 transition-colors">Sign In</a>
              <a href="/register" className="px-5 py-2 bg-accent-subtle/20 border border-white/30 text-white rounded-lg font-bold text-sm hover:bg-accent-subtle/30 transition-colors">Create Account</a>
            </div>
          </div>
        </div>
      )}

      <LibraryGrid books={bookData} />
    </div>
  );
}
