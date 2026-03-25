import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod/v4";

const bookRequestSchema = z.object({
  bookName: z.string().min(2, "Book name must be at least 2 characters"),
  subject: z.string().optional(),
  exam: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requests = await prisma.bookRequest.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ requests });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = bookRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { bookName, subject, exam, notes } = parsed.data;

    const existing = await prisma.bookRequest.findFirst({
      where: {
        userId: session.user.id,
        bookName: { equals: bookName, mode: "insensitive" },
      },
    });

    if (existing) {
      return NextResponse.json({ error: "You've already requested this book" }, { status: 400 });
    }

    const request = await prisma.bookRequest.create({
      data: {
        userId: session.user.id,
        bookName,
        subject,
        exam,
        notes,
      },
    });

    return NextResponse.json({ request });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}