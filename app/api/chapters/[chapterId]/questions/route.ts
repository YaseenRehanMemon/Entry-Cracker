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
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { chapterId } = await params;

    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        book: {
          include: {
            userAccess: { where: { userId: session.user.id } },
          },
        },
      },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    const hasAccess =
      session.user.role === "ADMIN" ||
      chapter.isFreeDemo ||
      chapter.book.userAccess.length > 0;

    if (!hasAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") || "practice";
    const limit = parseInt(searchParams.get("limit") || "0");

    const isPractice = mode === "practice";

    let questions = await prisma.question.findMany({
      where: { chapterId },
      include: {
        options: {
          select: isPractice
            ? { id: true, key: true, text: true, isCorrect: true }
            : { id: true, key: true, text: true },
        },
        tags: { include: { tag: { select: { name: true } } } },
        examHistory: { select: { examName: true, year: true, session: true } },
      },
      orderBy: { sourceId: "asc" },
    });

    if (mode === "test") {
      questions = questions.sort(() => Math.random() - 0.5);
      if (limit > 0) questions = questions.slice(0, limit);
    }

    return NextResponse.json({ questions });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
