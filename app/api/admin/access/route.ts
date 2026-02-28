import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const bookId = searchParams.get("bookId");

  if (userId) {
    const access = await prisma.userBookAccess.findMany({
      where: { userId },
      select: { bookId: true },
    });
    return NextResponse.json({ accessBookIds: access.map((a: { bookId: string }) => a.bookId) });
  }

  if (bookId) {
    const access = await prisma.userBookAccess.findMany({
      where: { bookId },
      select: { userId: true },
    });
    return NextResponse.json({ userIds: access.map((a: { userId: string }) => a.userId) });
  }

  const books = await prisma.book.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { chapters: true, userAccess: true } },
    },
  });

  return NextResponse.json({ books });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId, bookId } = await request.json();

  await prisma.userBookAccess.upsert({
    where: { userId_bookId: { userId, bookId } },
    update: {},
    create: { userId, bookId, grantedBy: session.user.id },
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId, bookId } = await request.json();

  await prisma.userBookAccess.deleteMany({ where: { userId, bookId } });

  return NextResponse.json({ success: true });
}
