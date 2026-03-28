import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BUNDLE_TYPES, DEFAULT_ACCESS_DURATION_DAYS } from "@/lib/constants";
import { adminPurchaseActionSchema } from "@/lib/validations";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") || "50")));

    const where = status ? { status } : undefined;

    const [purchases, total] = await Promise.all([
      prisma.purchase.findMany({
        where,
        include: {
          user: { select: { name: true, email: true } },
          book: { select: { name: true } },
        },
        orderBy: [
          { status: "asc" },
          { createdAt: "desc" },
        ],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.purchase.count({ where }),
    ]);

    const result = purchases.map((p: (typeof purchases)[number]) => ({
      id: p.id,
      userId: p.userId,
      userName: p.user.name,
      userEmail: p.user.email,
      bookId: p.bookId,
      bookName: p.book?.name ?? null,
      bundleType: p.bundleType,
      bundleLabel: p.bundleType
        ? BUNDLE_TYPES[p.bundleType as keyof typeof BUNDLE_TYPES]?.label ?? p.bundleType
        : null,
      amount: p.amount,
      status: p.status,
      screenshotUrl: p.screenshotUrl,
      rejectionNote: p.rejectionNote,
      startDate: p.startDate?.toISOString() ?? null,
      endDate: p.endDate?.toISOString() ?? null,
      createdAt: p.createdAt.toISOString(),
      approvedAt: p.approvedAt?.toISOString() ?? null,
    }));

    return NextResponse.json({ purchases: result, total, page, pageSize });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const parsed = adminPurchaseActionSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { purchaseId, action, durationDays, rejectionNote } = parsed.data;

    const purchase = await prisma.purchase.findUnique({
      where: { id: purchaseId },
      include: {
        book: {
          include: {
            subject: true,
          },
        },
      },
    });

    if (!purchase) {
      return NextResponse.json({ error: "Purchase not found" }, { status: 404 });
    }

    if (purchase.status !== "PENDING") {
      return NextResponse.json({ error: "Purchase is not pending" }, { status: 400 });
    }

    if (action === "approve") {
      const isForeverFlpPurchase =
        Boolean(purchase.bookId) && purchase.book?.subject.name === "Mock Tests";
      const days =
        durationDays !== undefined
          ? durationDays
          : isForeverFlpPurchase
            ? 0
            : DEFAULT_ACCESS_DURATION_DAYS;
      const startDate = new Date();
      const endDate = days === 0 ? null : new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);

      const updated = await prisma.purchase.update({
        where: { id: purchaseId },
        data: {
          status: "APPROVED",
          startDate,
          endDate,
          approvedAt: new Date(),
          approvedById: session.user.id,
        },
      });

      return NextResponse.json({ purchase: updated });
    }

    if (action === "reject") {
      const updated = await prisma.purchase.update({
        where: { id: purchaseId },
        data: {
          status: "REJECTED",
          rejectionNote: rejectionNote || null,
        },
      });

      return NextResponse.json({ purchase: updated });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
