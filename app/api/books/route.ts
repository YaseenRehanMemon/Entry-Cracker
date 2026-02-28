import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const books = await prisma.book.findMany({
    include: {
      subject: { include: { exam: true } },
      _count: { select: { chapters: true } },
      userAccess: {
        where: { userId: session.user.id },
        select: { id: true },
      },
    },
  });

  return NextResponse.json({
    books: books.map((b: (typeof books)[number]) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      description: b.description,
      coverColor: b.coverColor,
      subject: b.subject.name,
      exam: b.subject.exam.name,
      chapterCount: b._count.chapters,
      hasAccess: b.userAccess.length > 0,
    })),
  });
}
