import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import QuestionReportList from "@/components/admin/QuestionReportList";
import ChapterReportList from "@/components/admin/ChapterReportList";

export default async function AdminReportsPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") redirect("/dashboard");

  const db = prisma as any;
  const qModel = Object.keys(db).find(k => k.toLowerCase() === "questionreport") || "questionReport";
  const cModel = Object.keys(db).find(k => k.toLowerCase() === "chapterreport") || "chapterReport";

  const [qReports, chReports] = await Promise.all([
    db[qModel] ? db[qModel].findMany({
      where: { status: "PENDING" },
      include: {
        user: { select: { name: true, email: true } },
        question: {
          include: {
            options: true,
            chapter: { include: { book: true } }
          }
        }
      },
      orderBy: { createdAt: "desc" },
    }) : Promise.resolve([]),
    db[cModel] ? db[cModel].findMany({
      where: { status: "PENDING" },
      include: {
        user: { select: { name: true, email: true } },
        chapter: { include: { book: true } }
      },
      orderBy: { createdAt: "desc" },
    }) : Promise.resolve([])
  ]);

  return (
    <div className="space-y-10 pb-20">
      <div>
        <h1 className="text-h1 text-text-primary mb-6">Chapter Level Reports</h1>
        <ChapterReportList initialReports={chReports} />
      </div>

      <div>
        <h1 className="text-h1 text-text-primary mb-6">Question Reports</h1>
        <QuestionReportList initialReports={qReports} />
      </div>
    </div>
  );
}
