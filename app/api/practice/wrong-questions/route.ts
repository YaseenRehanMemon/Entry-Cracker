import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

// GET wrong questions for user
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get("bookId");
    const chapterId = searchParams.get("chapterId");
    const limit = parseInt(searchParams.get("limit") || "50");
    const mastered = searchParams.get("mastered") === "true";

    // Build where clause for wrong attempts
    const where: Prisma.UserAttemptWhereInput = {
      userId: session.user.id,
      isCorrect: false,
    };

    // Filter by chapter or book
    if (chapterId) {
      where.question = { chapterId };
    } else if (bookId) {
      // Get chapters for this book
      const chapters = await prisma.chapter.findMany({
        where: { bookId },
        select: { id: true },
      });
      where.question = { chapterId: { in: chapters.map((c: { id: string }) => c.id) } };
    }

    // Exclude mastered questions if not requested
    if (!mastered) {
      where.masteredAt = null;
    }

    // Get wrong attempts with question details
    const wrongAttempts = await prisma.userAttempt.findMany({
      where,
      include: {
        question: {
          include: {
            chapter: {
              include: {
                book: {
                  include: {
                    subject: { include: { exam: true } },
                  },
                },
              },
            },
            options: true,
            tags: { include: { tag: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" }, // Oldest wrong answers first (spaced repetition)
      take: limit,
    });

    // Group by question (in case of multiple attempts on same question)
    type WrongAttempt = typeof wrongAttempts[number];
    const questionMap = new Map<string, { attempt: WrongAttempt; wrongCount: number; lastAttempt: Date }>();
    wrongAttempts.forEach((attempt) => {
      if (!questionMap.has(attempt.questionId)) {
        questionMap.set(attempt.questionId, {
          attempt,
          wrongCount: 1,
          lastAttempt: attempt.createdAt,
        });
      } else {
        const existing = questionMap.get(attempt.questionId)!;
        existing.wrongCount++;
        if (attempt.createdAt > existing.lastAttempt) {
          existing.lastAttempt = attempt.createdAt;
          existing.attempt = attempt;
        }
      }
    });

    // Convert to array and sort by last attempt (oldest first for spaced repetition)
    const questions = Array.from(questionMap.values())
      .map((v) => ({ ...v.attempt, wrongCount: v.wrongCount }))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("[GET /api/practice/wrong-questions]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// POST mark question as mastered
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { questionId, action } = body;

    if (!questionId || !action) {
      return NextResponse.json(
        { error: "questionId and action are required" },
        { status: 400 }
      );
    }

    if (action === "master") {
      // Mark all attempts for this question as mastered
      await prisma.userAttempt.updateMany({
        where: {
          userId: session.user.id,
          questionId,
        },
        data: {
          masteredAt: new Date(),
        },
      });
    } else if (action === "unmaster") {
      // Remove mastered status
      await prisma.userAttempt.updateMany({
        where: {
          userId: session.user.id,
          questionId,
        },
        data: {
          masteredAt: null,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[POST /api/practice/wrong-questions]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
