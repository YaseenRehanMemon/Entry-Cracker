import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { GUEST_DEMO_LIMIT, getGuestDemoCallbackUrl } from "@/lib/guest-demo-shared";

export const GUEST_DEMO_COOKIE = "mcq360_guest_demo";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export interface GuestDemoContext {
  sessionId: string;
  guestSessionKey: string;
}

export async function getOrCreateGuestDemoSession(seed?: {
  landingSource?: string | null;
  firstExamSlug?: string | null;
  firstSubjectName?: string | null;
  firstBookId?: string | null;
  firstChapterId?: string | null;
}): Promise<GuestDemoContext> {
  const cookieStore = await cookies();
  const existingKey = cookieStore.get(GUEST_DEMO_COOKIE)?.value;

  if (existingKey) {
    const existingSession = await prisma.guestPracticeSession.findUnique({
      where: { guestSessionKey: existingKey },
      select: { id: true, guestSessionKey: true },
    });

    if (existingSession) {
      return {
        sessionId: existingSession.id,
        guestSessionKey: existingSession.guestSessionKey,
      };
    }
  }

  const guestSessionKey = crypto.randomUUID();
  const createdSession = await prisma.guestPracticeSession.create({
    data: {
      guestSessionKey,
      landingSource: seed?.landingSource ?? "homepage-demo",
      firstExamSlug: seed?.firstExamSlug ?? null,
      firstSubjectName: seed?.firstSubjectName ?? null,
      firstBookId: seed?.firstBookId ?? null,
      firstChapterId: seed?.firstChapterId ?? null,
    },
    select: { id: true, guestSessionKey: true },
  });

  return {
    sessionId: createdSession.id,
    guestSessionKey: createdSession.guestSessionKey,
  };
}

export function attachGuestDemoCookie<T extends NextResponse>(response: T, guestSessionKey: string): T {
  response.cookies.set({
    name: GUEST_DEMO_COOKIE,
    value: guestSessionKey,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });

  return response;
}

export async function getGuestDemoAttemptCount(sessionId: string): Promise<number> {
  return prisma.guestPracticeAttempt.count({
    where: { guestPracticeSessionId: sessionId },
  });
}

export async function getGuestDemoChapterAttemptCount(sessionId: string, chapterId: string): Promise<number> {
  const rows = await prisma.guestPracticeAttempt.findMany({
    where: {
      guestPracticeSessionId: sessionId,
      chapterId,
    },
    select: {
      questionId: true,
    },
  });

  return new Set(rows.map((row) => row.questionId)).size;
}

export async function touchGuestDemoSession(sessionId: string) {
  await prisma.guestPracticeSession.update({
    where: { id: sessionId },
    data: { lastSeenAt: new Date() },
  });
}

export { GUEST_DEMO_LIMIT, getGuestDemoCallbackUrl };
