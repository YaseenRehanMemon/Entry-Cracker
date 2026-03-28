import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";
import { DEFAULT_FLP_TIME_LIMIT_MS, getOrderedFlpQuestions } from "@/lib/flps";
import { flpStartSchema } from "@/lib/validations";

type OrderedFlpQuestions = NonNullable<
  Awaited<ReturnType<typeof getOrderedFlpQuestions>>
>["questions"];

function serializeFlpQuestions(
  questions: OrderedFlpQuestions
) {
  return questions.map((question) => ({
    id: question.id,
    questionText: question.questionText,
    difficulty: question.difficulty,
    sectionName: question.sectionName,
    options: question.options.map((option) => ({
      id: option.id,
      key: option.key,
      text: option.text,
    })),
  }));
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = flpStartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { bookId, timeLimitMs = DEFAULT_FLP_TIME_LIMIT_MS } = parsed.data;
    const flpData = await getOrderedFlpQuestions(bookId);

    if (!flpData) {
      return NextResponse.json({ error: "FLP not found" }, { status: 404 });
    }

    const canAccess = await hasBookAccess(
      session.user.id,
      session.user.role,
      bookId
    );
    if (!canAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const existingSession = await prisma.flpSession.findFirst({
      where: {
        userId: session.user.id,
        bookId,
        status: "IN_PROGRESS",
      },
      include: {
        answers: {
          orderBy: { orderIndex: "asc" },
          include: {
            question: {
              include: {
                options: {
                  orderBy: { key: "asc" },
                  select: { id: true, key: true, text: true },
                },
              },
            },
          },
        },
      },
      orderBy: { startedAt: "desc" },
    });

    if (existingSession) {
      return NextResponse.json({
        sessionId: existingSession.id,
        resumed: true,
        questions: existingSession.answers.map((answer) => ({
          id: answer.question.id,
          questionText: answer.question.questionText,
          difficulty: answer.question.difficulty,
          sectionName: answer.sectionName,
          options: answer.question.options,
        })),
        timeLimitMs: existingSession.timeLimitMs,
      });
    }

    const createdSession = await prisma.flpSession.create({
      data: {
        userId: session.user.id,
        bookId,
        totalQuestions: flpData.totalQuestions,
        timeLimitMs,
        answers: {
          create: flpData.questions.map((question, index) => ({
            questionId: question.id,
            orderIndex: index,
            sectionName: question.sectionName,
          })),
        },
      },
    });

    return NextResponse.json({
      sessionId: createdSession.id,
      resumed: false,
      questions: serializeFlpQuestions(flpData.questions),
      timeLimitMs,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
