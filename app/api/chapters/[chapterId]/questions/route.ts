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
      select: {
        id: true,
        isFreeDemo: true,
        bookId: true,
      },
    });

    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    const canAccess =
      chapter.isFreeDemo ||
      (await hasBookAccess(session.user.id, session.user.role, chapter.bookId));

    if (!canAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") || "practice";
    const limit = parseInt(searchParams.get("limit") || "0");
    const difficultyParam = searchParams.get("difficulty");
    const difficulty =
      difficultyParam === "EASY" || difficultyParam === "MEDIUM" || difficultyParam === "HARD"
        ? difficultyParam
        : null;
    const where = difficulty ? { chapterId, difficulty } : { chapterId };

    const isPractice = mode === "practice";

    if (isPractice) {
      const rawPage = parseInt(searchParams.get("page") || "1");
      const rawPageSize = parseInt(searchParams.get("pageSize") || "20");
      const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
      const pageSize = isNaN(rawPageSize) || rawPageSize < 1 ? 20 : Math.min(rawPageSize, 100);
      const skip = (page - 1) * pageSize;

      const [totalQuestions, questions] = await Promise.all([
        prisma.question.count({ where }),
        prisma.question.findMany({
          where,
          include: {
            options: {
              select: { id: true, key: true, text: true, isCorrect: true },
            },
            tags: { include: { tag: { select: { name: true } } } },
            examHistory: { select: { examName: true, year: true, session: true } },
          },
          orderBy: { sourceId: "asc" },
          skip,
          take: pageSize,
        }),
      ]);

      const totalPages = Math.ceil(totalQuestions / pageSize);

      return NextResponse.json({
        questions,
        pagination: {
          page,
          pageSize,
          totalQuestions,
          totalPages,
          hasNext: page < totalPages,
        },
      });
    }

    // Test mode: use DB-level random sampling
    const effectiveLimit = limit > 0 ? limit : 1000;
    const randomIds = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Question"
      WHERE "chapterId" = ${chapterId}
      ${difficulty ? prisma.$queryRaw`AND "difficulty" = ${difficulty}` : prisma.$queryRaw``}
      ORDER BY RANDOM()
      LIMIT ${effectiveLimit}
    `;

    const questions = await prisma.question.findMany({
      where: { id: { in: randomIds.map((q) => q.id) } },
      include: {
        options: {
          select: { id: true, key: true, text: true },
        },
        tags: { include: { tag: { select: { name: true } } } },
        examHistory: { select: { examName: true, year: true, session: true } },
      },
    });

    return NextResponse.json({ questions });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
