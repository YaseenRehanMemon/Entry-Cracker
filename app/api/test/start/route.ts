import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { testStartSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = testStartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { chapterId, questionCount, timeLimitMs } = parsed.data;

    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        book: {
          include: { userAccess: { where: { userId: session.user.id } } },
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

    let questions = await prisma.question.findMany({
      where: { chapterId },
      include: {
        options: { select: { id: true, key: true, text: true } },
      },
    });

    questions = questions.sort(() => Math.random() - 0.5).slice(0, questionCount);

    const testSession = await prisma.testSession.create({
      data: {
        userId: session.user.id,
        chapterId,
        totalQuestions: questions.length,
        timeLimitMs,
        answers: {
          create: questions.map((q, i) => ({
            questionId: q.id,
            orderIndex: i,
          })),
        },
      },
    });

    return NextResponse.json({
      sessionId: testSession.id,
      questions: questions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        difficulty: q.difficulty,
        options: q.options,
      })),
      timeLimitMs,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
