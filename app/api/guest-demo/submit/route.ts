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

    const existingAttempt = await prisma.guestPracticeAttempt.findUnique({
      where: {
        guestPracticeSessionId_questionId: {
          guestPracticeSessionId: guestSession.sessionId,
          questionId,
        },
      },
      select: {
        id: true,
        isCorrect: true,
        selectedOption: true,
      },
    });

    if (existingAttempt) {
      const correctOption = question.options.find((option) => option.isCorrect)?.key ?? null;
      const currentCount = await getGuestDemoChapterAttemptCount(guestSession.sessionId, chapterId);
      const response = NextResponse.json({
        isCorrect: existingAttempt.isCorrect,
        correctOption,
        explanation: pickExplanation(question.explanation1, question.explanation2),
        remainingAttempts: Math.max(0, GUEST_DEMO_LIMIT - currentCount),
        signupRequired: currentCount >= GUEST_DEMO_LIMIT,
      });

      return attachGuestDemoCookie(response, guestSession.guestSessionKey);
    }

    const correctOption = question.options.find((option) => option.isCorrect)?.key ?? null;
    const isCorrect = correctOption === selectedOption;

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

    const nextCount = usedAttempts + 1;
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
