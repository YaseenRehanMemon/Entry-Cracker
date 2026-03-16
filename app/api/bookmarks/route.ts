import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

// GET all bookmarks for the user
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get("bookId");
    const chapterId = searchParams.get("chapterId");
    const subjectId = searchParams.get("subjectId");

    // Build where clause
    const where: Prisma.BookmarkWhereInput = { userId: session.user.id };

    // Filter by book/chapter/subject if provided
    if (bookId || chapterId || subjectId) {
      where.question = {};
      if (chapterId) {
        where.question.chapterId = chapterId;
      } else if (bookId) {
        // Get chapters for this book
        const chapters = await prisma.chapter.findMany({
          where: { bookId },
          select: { id: true },
        });
        where.question.chapterId = { in: chapters.map((c: { id: string }) => c.id) };
      } else if (subjectId) {
        // Get books for this subject, then chapters
        const books = await prisma.book.findMany({
          where: { subjectId },
          include: { chapters: { select: { id: true } } },
        });
        const chapterIds = books.flatMap((b: { chapters: { id: string }[] }) =>
          b.chapters.map((c: { id: string }) => c.id)
        );
        where.question.chapterId = { in: chapterIds };
      }
    }

    const bookmarks = await prisma.bookmark.findMany({
      where,
      include: {
        question: {
          include: {
            chapter: {
              include: {
                book: {
                  include: {
                    subject: { include: { exam: true } },
                  },
                },
              },
            },
            options: true,
            tags: { include: { tag: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookmarks });
  } catch (error) {
    console.error("[GET /api/bookmarks]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
