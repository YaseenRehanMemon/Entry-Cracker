import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [users, questions, attempts, correct, guestSessions, guestAttempts] = await Promise.all([
      prisma.user.count(),
      prisma.question.count(),
      prisma.userAttempt.count(),
      prisma.userAttempt.count({ where: { isCorrect: true } }),
      prisma.guestPracticeSession.count(),
      prisma.guestPracticeAttempt.count(),
    ]);

    return NextResponse.json({
      users,
      questions,
      attempts,
      guestSessions,
      guestAttempts,
      accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
    });
  } catch (error) {
    console.error("[GET /api/admin/stats]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
