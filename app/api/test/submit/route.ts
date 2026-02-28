import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await request.json();

    const testSession = await prisma.testSession.findUnique({
      where: { id: sessionId },
      include: {
        answers: {
          include: { question: { include: { options: true } } },
        },
      },
    });

    if (!testSession || testSession.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (testSession.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "Test already submitted" }, { status: 400 });
    }

    let correctCount = 0;
    const attemptData = [];

    for (const answer of testSession.answers) {
      if (!answer.selectedOption) continue;

      const correctOpt = answer.question.options.find((o: { isCorrect: boolean; key: string }) => o.isCorrect);
      const isCorrect = correctOpt?.key === answer.selectedOption;

      if (isCorrect) correctCount++;

      attemptData.push({
        userId: session.user.id,
        questionId: answer.questionId,
        selectedOption: answer.selectedOption,
        isCorrect,
        mode: "TEST",
        testSessionId: sessionId,
      });
    }

    const answeredCount = testSession.answers.filter((a: { selectedOption: string | null }) => a.selectedOption).length;
    const score =
      answeredCount > 0
        ? Math.round((correctCount / testSession.totalQuestions) * 100)
        : 0;

    // Atomic update with race condition protection
    const [updated] = await prisma.$transaction([
      prisma.testSession.updateMany({
        where: { id: sessionId, userId: session.user.id, status: "IN_PROGRESS" },
        data: { status: "COMPLETED", submittedAt: new Date(), score },
      }),
      prisma.userAttempt.createMany({ data: attemptData }),
    ]);

    if (updated.count === 0) {
      return NextResponse.json({ error: "Test already submitted" }, { status: 400 });
    }

    return NextResponse.json({
      score,
      correct: correctCount,
      total: testSession.totalQuestions,
      answered: answeredCount,
      sessionId,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
