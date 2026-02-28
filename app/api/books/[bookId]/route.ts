import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ bookId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookId } = await params;

    const [book, userHasAccess] = await Promise.all([
      prisma.book.findUnique({
        where: { id: bookId },
        include: {
          subject: { include: { exam: true } },
          chapters: {
            orderBy: { sortOrder: "asc" },
            include: { _count: { select: { questions: true } } },
          },
        },
      }),
      hasBookAccess(session.user.id, session.user.role, bookId),
    ]);

    if (!book) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ book, hasAccess: userHasAccess });
  } catch (error) {
    console.error("[GET /api/books/[bookId]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
