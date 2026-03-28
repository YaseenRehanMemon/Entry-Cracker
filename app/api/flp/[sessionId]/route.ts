import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";
import { flpUpdateSchema } from "@/lib/validations";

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
    const parsed = flpUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { questionId, selectedOption, isFlagged } = parsed.data;

    const flpSession = await prisma.flpSession.findUnique({
      where: { id: sessionId },
      select: { id: true, userId: true, status: true, bookId: true },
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

    const updateData: { selectedOption?: string; isFlagged?: boolean } = {};
    if (selectedOption !== undefined) updateData.selectedOption = selectedOption;
    if (isFlagged !== undefined) updateData.isFlagged = isFlagged;

    await prisma.flpAnswer.updateMany({
      where: { flpSessionId: sessionId, questionId },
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

    const flpSession = await prisma.flpSession.findUnique({
      where: { id: sessionId },
      include: {
        book: {
          include: {
            subject: { include: { exam: true } },
          },
        },
        answers: {
          orderBy: { orderIndex: "asc" },
          include: {
            question: {
              include: {
                options: {
                  orderBy: { key: "asc" },
                },
                tags: { include: { tag: { select: { name: true } } } },
                chapter: { select: { id: true, name: true } },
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

    const shouldHideAnswers = flpSession.status === "IN_PROGRESS";

    return NextResponse.json({
      session: {
        ...flpSession,
        answers: flpSession.answers.map((answer) => ({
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
