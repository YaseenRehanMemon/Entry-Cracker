import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { testUpdateSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;
    const body = await request.json();
    const parsed = testUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { questionId, selectedOption, isFlagged } = parsed.data;

    const testSession = await prisma.testSession.findUnique({
      where: { id: sessionId },
    });

    if (!testSession || testSession.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (testSession.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "Test already submitted" }, { status: 400 });
    }

    const updateData: { selectedOption?: string; isFlagged?: boolean } = {};
    if (selectedOption !== undefined) updateData.selectedOption = selectedOption;
    if (isFlagged !== undefined) updateData.isFlagged = isFlagged;

    await prisma.testAnswer.updateMany({
      where: { testSessionId: sessionId, questionId },
      data: updateData,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;

    const testSession = await prisma.testSession.findUnique({
      where: { id: sessionId },
      include: {
        chapter: { include: { book: { include: { subject: true } } } },
        answers: {
          orderBy: { orderIndex: "asc" },
          include: {
            question: {
              include: {
                options: true,
                tags: { include: { tag: { select: { name: true } } } },
              },
            },
          },
        },
      },
    });

    if (!testSession || testSession.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const shouldHideAnswers = testSession.status === "IN_PROGRESS";

    return NextResponse.json({
      session: {
        ...testSession,
        answers: testSession.answers.map((answer) => ({
          ...answer,
          question: {
            ...answer.question,
            options: answer.question.options.map((option) => ({
              id: option.id,
              key: option.key,
              text: option.text,
              ...(shouldHideAnswers ? {} : { isCorrect: option.isCorrect }),
            })),
          },
        })),
      },
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
