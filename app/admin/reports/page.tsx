import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import QuestionReportList from "@/components/admin/QuestionReportList";

export default async function AdminReportsPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") redirect("/dashboard");

  const reports = await (prisma as any).questionReport.findMany({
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
  });

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Content Reports</h1>
      <QuestionReportList initialReports={reports} />
    </div>
  );
}
