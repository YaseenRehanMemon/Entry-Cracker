import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const books = await prisma.book.findMany({
      where: { isComingSoon: true },
      include: {
        subject: {
          include: { exam: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ books });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { bookId, isComingSoon } = body;

    if (!bookId || typeof isComingSoon !== "boolean") {
      return NextResponse.json({ error: "Missing bookId or isComingSoon" }, { status: 400 });
    }

    const book = await prisma.book.update({
      where: { id: bookId },
      data: { isComingSoon },
    });

    return NextResponse.json({ book });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}