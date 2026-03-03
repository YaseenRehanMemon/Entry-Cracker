import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

// POST toggle bookmark - creates if not exists, deletes if exists
export async function POST(
  request: Request,
  { params }: { params: Promise<{ questionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { questionId } = await params;
    const body = await request.json().catch(() => ({}));
    const { note } = body;

    // Check if bookmark exists
    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_questionId: {
          userId: session.user.id,
          questionId,
        },
      },
    });

    if (existing) {
      // Delete existing bookmark (toggle off)
      await prisma.bookmark.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ bookmark: null, action: "removed" });
    } else {
      // Create new bookmark (toggle on)
      const bookmark = await prisma.bookmark.create({
        data: {
          userId: session.user.id,
          questionId,
          note: note || null,
        },
        include: {
          question: {
            include: {
              options: true,
              chapter: {
                include: {
                  book: {
                    include: {
                      subject: { include: { exam: true } },
                    },
                  },
                },
              },
            },
          },
        },
      });
      return NextResponse.json({ bookmark, action: "added" });
    }
  } catch (error) {
    console.error("[POST /api/bookmarks/[questionId]]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// DELETE bookmark
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ questionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { questionId } = await params;

    await prisma.bookmark.deleteMany({
      where: {
        userId: session.user.id,
        questionId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/bookmarks/[questionId]]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// GET check if bookmarked
export async function GET(
  request: Request,
  { params }: { params: Promise<{ questionId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { questionId } = await params;

    const bookmark = await prisma.bookmark.findUnique({
      where: {
        userId_questionId: {
          userId: session.user.id,
          questionId,
        },
      },
      include: {
        question: {
          include: {
            options: true,
            chapter: {
              include: {
                book: {
                  include: {
                    subject: { include: { exam: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ bookmark: bookmark || null });
  } catch (error) {
    console.error("[GET /api/bookmarks/[questionId]]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
