import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reportId } = await params;
    const db = prisma as any;

    await (db.chapterReport || db.ChapterReport).update({
      where: { id: reportId },
      data: { status: "RESOLVED" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[ChapterReportResolve] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
