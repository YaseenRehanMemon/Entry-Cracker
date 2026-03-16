import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";
import { z } from "zod";

const syncSchema = z.object({
  chapterId: z.string(),
  currentIndex: z.number(),
  elapsedMs: z.number(),
  correctCount: z.number(),
  incorrectCount: z.number(),
  skippedCount: z.number(),
  totalQuestions: z.number(),
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = syncSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const { chapterId, ...data } = parsed.data;

    // Verify user has access to the chapter's book
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { bookId: true, isFreeDemo: true },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    // Access control: Check if user has access to the book
    const canAccess = chapter.isFreeDemo || await hasBookAccess(
      session.user.id,
      session.user.role || "USER",
      chapter.bookId
    );

    if (!canAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    await prisma.practiceSession.upsert({
      where: {
        userId_chapterId: {
          userId: session.user.id,
          chapterId,
        },
      },
      update: {
        ...data,
        lastActiveAt: new Date(),
      },
      create: {
        userId: session.user.id,
        chapterId,
        ...data,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[SessionSync] Error:", error);
    return NextResponse.json({ error: "Failed to sync" }, { status: 500 });
  }
}
