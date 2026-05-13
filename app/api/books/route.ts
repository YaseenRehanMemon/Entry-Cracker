import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getUserAccessibleBookIds } from "@/lib/access";
import { getSiteSettings } from "@/lib/settings";
import { isHiddenFromStorefront } from "@/lib/catalog";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [books, accessibleIds, siteSettings] = await Promise.all([
      prisma.book.findMany({
        include: {
          subject: { include: { exam: true } },
          _count: { select: { chapters: true } },
        },
      }),
      getUserAccessibleBookIds(session.user.id, session.user.role),
      getSiteSettings(),
    ]);
    const disabledBookIds = new Set(siteSettings.disabledBookIds);

    return NextResponse.json({
      books: books
      .map((b) => ({ ...b, isEnabled: !disabledBookIds.has(b.id) }))
      .filter((b) => !isHiddenFromStorefront(b))
      .map((b) => ({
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
