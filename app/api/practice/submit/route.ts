import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { practiceSubmitSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = practiceSubmitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { questionId, selectedOption, timeTakenMs } = parsed.data;

    // Fix Race Condition: Prevent duplicate submissions for the same question within a tiny window
    const recentAttempt = await prisma.userAttempt.findFirst({
      where: {
        userId: session.user.id,
        questionId,
        createdAt: { gte: new Date(Date.now() - 2000) }, // last 2 seconds
      },
    });

    if (recentAttempt) {
      return NextResponse.json({ error: "Already submitted" }, { status: 409 });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { options: true },
    });

    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const correctOpt = question.options.find((o: { isCorrect: boolean; key: string }) => o.isCorrect);
    const isCorrect = correctOpt?.key === selectedOption;

    await prisma.userAttempt.create({
      data: {
        userId: session.user.id,
        questionId,
        selectedOption,
        isCorrect,
        timeTakenMs,
        mode: "PRACTICE",
      },
    });

    return NextResponse.json({
      isCorrect,
      correctOption: correctOpt?.key,
      explanation1: question.explanation1,
      explanation2: question.explanation2,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
