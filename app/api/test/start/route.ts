import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { testStartSchema } from "@/lib/validations";
import { hasBookAccess } from "@/lib/access";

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

    const { chapterId, questionCount, difficulty, timeLimitMs } = parsed.data;

    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, isFreeDemo: true, bookId: true },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    const canAccess =
      chapter.isFreeDemo ||
      (await hasBookAccess(session.user.id, session.user.role, chapter.bookId));
    if (!canAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Use DB-level random sampling instead of fetch-all-then-slice
    const randomIds = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Question"
      WHERE "chapterId" = ${chapterId}
      ${difficulty ? prisma.$queryRaw`AND "difficulty" = ${difficulty}` : prisma.$queryRaw``}
      ORDER BY RANDOM()
      LIMIT ${questionCount}
    `;

    const questions = await prisma.question.findMany({
      where: { id: { in: randomIds.map((q) => q.id) } },
      include: {
        options: { select: { id: true, key: true, text: true } },
      },
    });

    const testSession = await prisma.testSession.create({
      data: {
        userId: session.user.id,
        chapterId,
        totalQuestions: questions.length,
        timeLimitMs,
        answers: {
          create: questions.map((q: (typeof questions)[number], i: number) => ({
            questionId: q.id,
            orderIndex: i,
          })),
        },
      },
    });

    return NextResponse.json({
      sessionId: testSession.id,
      questions: questions.map((q: (typeof questions)[number]) => ({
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
