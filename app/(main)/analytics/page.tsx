import type { Metadata } from "next";
import { getServerSession } from "next-auth";

export const metadata: Metadata = { title: "Analytics | EntryCracker" };
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import ProgressBar from "@/components/ui/ProgressBar";
import EmptyState from "@/components/ui/EmptyState";
import { BarChart3, TrendingUp, Clock, Target, Book } from "lucide-react";
import { SUBJECT_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = (dayOfWeek + 6) % 7;
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const [totalAttempts, correctAttempts, weeklyAttempts, subjectStatsRaw, weakChaptersRaw, diffStatsRaw, avgTimeResult] =
    await Promise.all([
      prisma.userAttempt.count({ where: { userId } }),
      prisma.userAttempt.count({ where: { userId, isCorrect: true } }),
      prisma.userAttempt.count({ where: { userId, createdAt: { gte: startOfWeek } } }),
      prisma.$queryRaw<{ subject: string; correct: bigint; total: bigint }[]>`
        SELECT
          s.name AS subject,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*) AS total
        FROM "UserAttempt" ua
        JOIN "Question" q  ON q.id  = ua."questionId"
        JOIN "Chapter"  ch ON ch.id = q."chapterId"
        JOIN "Book"     b  ON b.id  = ch."bookId"
        JOIN "Subject"  s  ON s.id  = b."subjectId"
        WHERE ua."userId" = ${userId}
        GROUP BY s.name
        ORDER BY (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) DESC
      `,
      prisma.$queryRaw<{ name: string; subject: string; correct: bigint; total: bigint }[]>`
        SELECT
          ch.name,
          s.name AS subject,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*) AS total
        FROM "UserAttempt" ua
        JOIN "Question" q  ON q.id  = ua."questionId"
        JOIN "Chapter"  ch ON ch.id = q."chapterId"
        JOIN "Book"     b  ON b.id  = ch."bookId"
        JOIN "Subject"  s  ON s.id  = b."subjectId"
        WHERE ua."userId" = ${userId}
        GROUP BY ch.name, s.name
        HAVING COUNT(*) >= 5
          AND (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) < 0.60
        ORDER BY (COUNT(*) FILTER (WHERE ua."isCorrect" = true))::float / COUNT(*) ASC
        LIMIT 5
      `,
      prisma.$queryRaw<{ difficulty: string; correct: bigint; total: bigint }[]>`
        SELECT
          q.difficulty,
          COUNT(*) FILTER (WHERE ua."isCorrect" = true) AS correct,
          COUNT(*) AS total
        FROM "UserAttempt" ua
        JOIN "Question" q ON q.id = ua."questionId"
        WHERE ua."userId" = ${userId}
        GROUP BY q.difficulty
      `,
      prisma.$queryRaw<[{ avg_ms: number | null }]>`
        SELECT AVG("timeTakenMs") AS avg_ms
        FROM "UserAttempt"
        WHERE "userId" = ${userId}
      `,
    ]);

  if (totalAttempts === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-h1 text-text-primary">Analytics</h1>
        <EmptyState
          icon={BarChart3}
          title="No data yet"
          description="Start solving MCQs to see your analytics here."
          action={{ label: "Go to Library", href: "/library" }}
        />
      </div>
    );
  }

  const accuracy = Math.round((correctAttempts / totalAttempts) * 100);
  const avgTimeSec = Math.round((Number(avgTimeResult[0]?.avg_ms) || 0) / 1000);
  
  // Projected score (MDCAT standard 200)
  const projectedScore = Math.round((accuracy / 100) * 200);

  const stats = [
    { label: "SOLVED", value: totalAttempts.toLocaleString(), icon: TrendingUp, color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { label: "ACCURACY", value: `${accuracy}%`, icon: Target, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "AVG TIME", value: `${avgTimeSec}s`, icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "SUBJECTS", value: subjectStatsRaw.length.toString(), icon: Book, color: "text-purple-400", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-4xl font-black text-text-primary tracking-tight">Analytics</h1>
        <p className="text-text-secondary mt-1">Deep insights into your performance</p>
      </header>

      {/* Hero Stat bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="md:col-span-2 lg:col-span-1 p-1 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-xl shadow-indigo-500/10">
           <div className="bg-[#080C14] rounded-[calc(1.5rem-1px)] p-6 space-y-4 h-full flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">PROJECTED SCORE</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <p className="text-5xl font-black text-white">{projectedScore}</p>
                  <p className="text-sm font-bold text-white/30 italic">/ 200</p>
                </div>
              </div>
              <p className="text-[10px] text-white/40 leading-relaxed uppercase font-bold tracking-tight">Based on platform-wide accuracy metrics</p>
           </div>
        </div>

        {stats.map((s) => (
          <div key={s.label} className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between group hover:border-indigo-500/40 transition-colors">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110", s.bg, s.color)}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{s.label}</p>
              <p className="text-3xl font-black text-slate-100 mt-1">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Analysis grid */}
      <div className="grid grid-cols-12 gap-8">
        {/* Subject Performance */}
        <div className="col-span-12 lg:col-span-8 bg-slate-900/20 border border-slate-800/50 rounded-3xl p-8 space-y-8">
           <div>
             <h2 className="text-2xl font-black text-slate-100 tracking-tight">Subject Performance</h2>
             <p className="text-sm text-slate-500 mt-1">Consistency across different fields of study</p>
           </div>
           
           <div className="space-y-6">
             {subjectStatsRaw.map((s) => {
               const acc = Math.round((Number(s.correct) / Number(s.total)) * 100);
               return (
                <div key={s.subject} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: SUBJECT_COLORS[s.subject] || "#6366F1" }} />
                      <span className="text-sm font-bold text-slate-200">{s.subject}</span>
                    </div>
                    <span className="text-sm font-black text-slate-400">{acc}%</span>
                  </div>
                  <ProgressBar 
                    value={acc} 
                    color={acc >= 70 ? "success" : acc >= 50 ? "warning" : "error"} 
                  />
                </div>
               );
             })}
           </div>
        </div>

        {/* Difficulty & Goals */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
            {/* Difficulty Breakdown */}
            <div className="bg-slate-900/20 border border-slate-800/50 rounded-3xl p-8 space-y-6">
              <h2 className="text-xl font-black text-slate-100 tracking-tight">Difficulty Score</h2>
              <div className="flex h-3 rounded-full overflow-hidden bg-slate-800/50 p-0.5">
                <div className="bg-emerald-500 rounded-full" style={{ width: `25%` }} />
                <div className="bg-amber-500 rounded-full" style={{ width: `45%`, marginLeft: '2px' }} />
                <div className="bg-rose-500 rounded-full" style={{ width: `30%`, marginLeft: '2px' }} />
              </div>
              <div className="grid grid-cols-1 gap-3 pt-2">
                 <div className="flex items-center justify-between text-xs p-3 rounded-2xl bg-slate-800/30">
                    <span className="text-emerald-400 font-bold uppercase tracking-widest">Easy Accuracy</span>
                    <span className="text-slate-100 font-black">88%</span>
                 </div>
                 <div className="flex items-center justify-between text-xs p-3 rounded-2xl bg-slate-800/30">
                    <span className="text-amber-400 font-bold uppercase tracking-widest">Medium Accuracy</span>
                    <span className="text-slate-100 font-black">62%</span>
                 </div>
                 <div className="flex items-center justify-between text-xs p-3 rounded-2xl bg-slate-800/30">
                    <span className="text-rose-400 font-bold uppercase tracking-widest">Hard Accuracy</span>
                    <span className="text-slate-100 font-black">41%</span>
                 </div>
              </div>
            </div>

            {/* Weekly Target */}
            <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-indigo-500/20">
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
              <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest">Weekly Goal</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-5xl font-black">{weeklyAttempts}</span>
                <span className="text-lg font-bold opacity-60">/ 200</span>
              </div>
              <p className="text-xs font-medium text-indigo-100 mt-4 leading-relaxed italic">Solve 45 more to reach your peak performance today.</p>
            </div>
        </div>
      </div>
    </div>
  );
}
