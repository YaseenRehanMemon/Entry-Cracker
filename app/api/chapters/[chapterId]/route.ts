import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ chapterId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { chapterId } = await params;

    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        book: { include: { subject: { include: { exam: true } } } },
        _count: { select: { questions: true } },
      },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Access control: Check if user has access to the book
    // Free demo chapters are accessible to all authenticated users
    const canAccess = chapter.isFreeDemo || await hasBookAccess(
      session.user.id,
      session.user.role || "USER",
      chapter.bookId
    );

    if (!canAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    return NextResponse.json({ chapter });
  } catch (error) {
    console.error("[GET /api/chapters/[chapterId]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
