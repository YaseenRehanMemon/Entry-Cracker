import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";
import { flpSubmitSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = flpSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { sessionId } = parsed.data;

    const flpSession = await prisma.flpSession.findUnique({
      where: { id: sessionId },
      include: {
        answers: {
          include: {
            question: {
              include: {
                options: true,
              },
            },
          },
        },
      },
    });

    if (!flpSession || flpSession.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const canAccess = await hasBookAccess(
      session.user.id,
      session.user.role,
      flpSession.bookId
    );
    if (!canAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (flpSession.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "Test already submitted" }, { status: 400 });
    }

    let correctCount = 0;
    const attemptData: Prisma.UserAttemptCreateManyInput[] = [];
    const sectionStats = new Map<
      string,
      { correct: number; total: number; answered: number }
    >();

    for (const answer of flpSession.answers) {
      const sectionName = answer.sectionName ?? "General";
      const current = sectionStats.get(sectionName) ?? {
        correct: 0,
        total: 0,
        answered: 0,
      };
      current.total += 1;

      if (answer.selectedOption) {
        current.answered += 1;
        const correctOpt = answer.question.options.find((option) => option.isCorrect);
        const isCorrect = correctOpt?.key === answer.selectedOption;

        if (isCorrect) {
          correctCount += 1;
          current.correct += 1;
        }

        attemptData.push({
          userId: session.user.id,
          questionId: answer.questionId,
          selectedOption: answer.selectedOption,
          isCorrect,
          mode: "FLP",
        });
      }

      sectionStats.set(sectionName, current);
    }

    const answeredCount = flpSession.answers.filter((answer) => answer.selectedOption).length;
    const score =
      answeredCount > 0
        ? Math.round((correctCount / flpSession.totalQuestions) * 100)
        : 0;

    const submitted = await prisma.$transaction(async (tx) => {
      const updated = await tx.flpSession.updateMany({
        where: { id: sessionId, userId: session.user.id, status: "IN_PROGRESS" },
        data: { status: "COMPLETED", submittedAt: new Date(), score },
      });

      if (updated.count === 0) {
        return false;
      }

      if (attemptData.length > 0) {
        await tx.userAttempt.createMany({ data: attemptData });
      }

      return true;
    });

    if (!submitted) {
      return NextResponse.json({ error: "Test already submitted" }, { status: 400 });
    }

    return NextResponse.json({
      score,
      correct: correctCount,
      total: flpSession.totalQuestions,
      answered: answeredCount,
      sectionBreakdown: Array.from(sectionStats.entries()).map(([sectionName, stats]) => ({
        sectionName,
        ...stats,
      })),
      sessionId,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
