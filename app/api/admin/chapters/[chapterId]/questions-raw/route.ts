import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ chapterId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { chapterId } = await params;

    const questions = await prisma.question.findMany({
      where: { chapterId },
      include: {
        options: true,
      },
      orderBy: { sourceId: "asc" },
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("[ChapterQuestionsRaw] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
