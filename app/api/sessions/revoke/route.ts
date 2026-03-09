import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    const currentSessionToken = token?.sessionToken;
    if (!currentSessionToken) {
      return NextResponse.json({ error: "Current session not found" }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const { sessionId, allOther } = body as { sessionId?: string; allOther?: boolean };

    if (allOther) {
      const currentSession = await prisma.userSession.findUnique({
        where: { sessionToken: currentSessionToken },
        select: { id: true },
      });

      await prisma.userSession.deleteMany({
        where: {
          userId: session.user.id,
          ...(currentSession ? { id: { not: currentSession.id } } : {}),
        },
      });

      return NextResponse.json({ success: true });
    }

    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    const target = await prisma.userSession.findUnique({
      where: { id: sessionId },
      select: { id: true, userId: true, sessionToken: true },
    });

    if (!target || target.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (target.sessionToken === currentSessionToken) {
      return NextResponse.json({ error: "Use sign out for this device" }, { status: 400 });
    }

    await prisma.userSession.delete({
      where: { id: sessionId },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
