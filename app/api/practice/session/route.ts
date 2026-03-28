import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { practiceSessionSchema } from "@/lib/validations";
import { hasBookAccess } from "@/lib/access";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = practiceSessionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { chapterId, currentIndex, totalQuestions, correctCount, incorrectCount, skippedCount, elapsedMs, isComplete, results } = parsed.data;

    // Verify chapter exists and user has access to the book
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, bookId: true, isFreeDemo: true },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    const userRole = (session.user as { role?: string }).role || "USER";
    const canAccess = chapter.isFreeDemo || await hasBookAccess(session.user.id, userRole, chapter.bookId);
    if (!canAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    await prisma.practiceSession.upsert({
      where: {
        userId_chapterId: {
          userId: session.user.id,
          chapterId,
        },
      },
      create: {
        userId: session.user.id,
        chapterId,
        currentIndex,
        totalQuestions,
        correctCount,
        incorrectCount,
        skippedCount,
        elapsedMs,
        isComplete,
        results: results ?? undefined,
      },
      update: {
        currentIndex,
        totalQuestions,
        correctCount,
        incorrectCount,
        skippedCount,
        elapsedMs,
        isComplete,
        results: results ?? undefined,
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
