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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ chapterId: string }> }
) {
  try {
    const { chapterId } = await params;

    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        id: true,
        name: true,
        isFreeDemo: true,
        bookId: true,
        book: {
          select: {
            id: true,
            name: true,
            subject: {
              select: {
                name: true,
                exam: {
                  select: {
                    slug: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: { questions: true },
        },
      },
    });

    if (!chapter || !chapter.isFreeDemo) {
      return NextResponse.json({ error: "Demo chapter not found" }, { status: 404 });
    }

    const guestSession = await getOrCreateGuestDemoSession({
      landingSource: "homepage-demo",
      firstExamSlug: chapter.book.subject.exam.slug,
      firstSubjectName: chapter.book.subject.name,
      firstBookId: chapter.bookId,
      firstChapterId: chapter.id,
    });

    const [usedAttempts, attemptedQuestionRows] = await Promise.all([
      getGuestDemoChapterAttemptCount(guestSession.sessionId, chapter.id),
      prisma.guestPracticeAttempt.findMany({
        where: {
          guestPracticeSessionId: guestSession.sessionId,
          chapterId: chapter.id,
        },
        select: {
          questionId: true,
        },
      }),
    ]);
    const remainingAttempts = Math.max(0, GUEST_DEMO_LIMIT - usedAttempts);

    if (remainingAttempts <= 0) {
      const response = NextResponse.json({
        signupRequired: true,
        questions: [],
        chapter: {
          id: chapter.id,
          name: chapter.name,
          bookId: chapter.bookId,
          bookName: chapter.book.name,
          subjectName: chapter.book.subject.name,
          examName: chapter.book.subject.exam.name,
        },
      });

      return attachGuestDemoCookie(response, guestSession.guestSessionKey);
    }

    const questions = await prisma.question.findMany({
      where: {
        chapterId: chapter.id,
        id: {
          notIn: attemptedQuestionRows.map((attempt) => attempt.questionId),
        },
      },
      orderBy: [
        { featuredOrder: "asc" },
        { sourceId: "asc" },
      ],
      take: remainingAttempts,
      select: {
        id: true,
        questionText: true,
        difficulty: true,
        featuredOrder: true,
        explanation1: true,
        explanation2: true,
        options: {
          orderBy: { key: "asc" },
          select: {
            id: true,
            key: true,
            text: true,
            isCorrect: true,
          },
        },
      },
    });

    await touchGuestDemoSession(guestSession.sessionId);

    const response = NextResponse.json({
      signupRequired: false,
      chapter: {
        id: chapter.id,
        name: chapter.name,
        bookId: chapter.bookId,
        bookName: chapter.book.name,
        subjectName: chapter.book.subject.name,
        examName: chapter.book.subject.exam.name,
        questionCount: chapter._count.questions,
        attemptedCount: usedAttempts,
      },
      questions: questions.map((question) => ({
        id: question.id,
        questionText: question.questionText,
        difficulty: question.difficulty,
        explanation: pickExplanation(question.explanation1, question.explanation2),
        correctOption: question.options.find((option) => option.isCorrect)?.key ?? null,
        options: question.options.map((option) => ({
          id: option.id,
          key: option.key,
          text: option.text,
        })),
      })),
    });

    return attachGuestDemoCookie(response, guestSession.guestSessionKey);
  } catch (error) {
    console.error("[GET /api/guest-demo/[chapterId]/questions]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
