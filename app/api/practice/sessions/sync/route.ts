import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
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
