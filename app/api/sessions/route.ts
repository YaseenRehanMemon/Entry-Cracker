import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions, MAX_ACTIVE_SESSIONS, SESSION_STALE_MS } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cutoff = new Date(Date.now() - SESSION_STALE_MS);
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    const currentSessionToken = token?.sessionToken;

    await prisma.userSession.deleteMany({
      where: {
        userId: session.user.id,
        lastActiveAt: { lt: cutoff },
      },
    });

    const sessions = await prisma.userSession.findMany({
      where: {
        userId: session.user.id,
        lastActiveAt: { gte: cutoff },
      },
      orderBy: [{ lastActiveAt: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      sessions: sessions.map((userSession) => ({
        id: userSession.id,
        userAgent: userSession.userAgent,
        ipAddress: userSession.ipAddress,
        createdAt: userSession.createdAt.toISOString(),
        lastActiveAt: userSession.lastActiveAt.toISOString(),
        isCurrent: userSession.sessionToken === currentSessionToken,
      })),
      maxDevices: MAX_ACTIVE_SESSIONS,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
