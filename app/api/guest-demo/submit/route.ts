import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  attachGuestDemoCookie,
  getGuestDemoChapterAttemptCount,
  getOrCreateGuestDemoSession,
  GUEST_DEMO_LIMIT,
  touchGuestDemoSession,
} from "@/lib/guest-demo";
import { pickExplanation } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { chapterId, questionId, selectedOption, timeTakenMs } = body ?? {};

    if (
      typeof chapterId !== "string" ||
      typeof questionId !== "string" ||
      typeof selectedOption !== "string" ||
      (timeTakenMs !== undefined && typeof timeTakenMs !== "number")
    ) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const guestSession = await getOrCreateGuestDemoSession({
      landingSource: "homepage-demo",
      firstChapterId: chapterId,
    });

    const usedAttempts = await getGuestDemoChapterAttemptCount(guestSession.sessionId, chapterId);
    if (usedAttempts >= GUEST_DEMO_LIMIT) {
      const response = NextResponse.json(
        {
          signupRequired: true,
          error: "Signup required",
        },
        { status: 403 }
      );

      return attachGuestDemoCookie(response, guestSession.guestSessionKey);
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: {
        id: true,
        chapterId: true,
        explanation1: true,
        explanation2: true,
        chapter: {
          select: {
            id: true,
            isFreeDemo: true,
            bookId: true,
          },
        },
        options: {
          select: {
            key: true,
            isCorrect: true,
          },
        },
      },
    });

    if (!question || question.chapterId !== chapterId || !question.chapter.isFreeDemo) {
      return NextResponse.json({ error: "Question not available" }, { status: 404 });
    }

    const correctOption = question.options.find((option) => option.isCorrect)?.key ?? null;
    const isCorrect = correctOption === selectedOption;
    const hadQuestionAttemptBefore = !!(await prisma.guestPracticeAttempt.findFirst({
      where: {
        guestPracticeSessionId: guestSession.sessionId,
        chapterId,
        questionId,
      },
      select: { id: true },
    }));

    await prisma.guestPracticeAttempt.create({
      data: {
        guestPracticeSessionId: guestSession.sessionId,
        questionId,
        chapterId,
        bookId: question.chapter.bookId,
        selectedOption,
        isCorrect,
        timeTakenMs: typeof timeTakenMs === "number" ? Math.round(timeTakenMs) : null,
      },
    });

    await touchGuestDemoSession(guestSession.sessionId);

    const nextCount = usedAttempts + (hadQuestionAttemptBefore ? 0 : 1);
    const remainingAttempts = Math.max(0, GUEST_DEMO_LIMIT - nextCount);
    const response = NextResponse.json({
      isCorrect,
      correctOption,
      explanation: pickExplanation(question.explanation1, question.explanation2),
      remainingAttempts,
      signupRequired: remainingAttempts <= 0,
    });

    return attachGuestDemoCookie(response, guestSession.guestSessionKey);
  } catch (error) {
    console.error("[POST /api/guest-demo/submit]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
