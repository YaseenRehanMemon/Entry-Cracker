import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getUserAccessibleBookIds } from "@/lib/access";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [books, accessibleIds] = await Promise.all([
      prisma.book.findMany({
        include: {
          subject: { include: { exam: true } },
          _count: { select: { chapters: true } },
        },
      }),
      getUserAccessibleBookIds(session.user.id, session.user.role),
    ]);

    return NextResponse.json({
      books: books.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        description: b.description,
        coverColor: b.coverColor,
        subject: b.subject.name,
        exam: b.subject.exam.name,
        chapterCount: b._count.chapters,
        hasAccess: accessibleIds.has(b.id),
      })),
    });
  } catch (error) {
    console.error("[GET /api/books]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
