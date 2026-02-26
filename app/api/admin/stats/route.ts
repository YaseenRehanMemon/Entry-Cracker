import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [users, questions, attempts, correct] = await Promise.all([
    prisma.user.count(),
    prisma.question.count(),
    prisma.userAttempt.count(),
    prisma.userAttempt.count({ where: { isCorrect: true } }),
  ]);

  return NextResponse.json({
    users,
    questions,
    attempts,
    accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
  });
}
