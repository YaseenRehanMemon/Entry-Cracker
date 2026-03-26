import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { BUNDLE_TYPES } from "@/lib/constants";
import { getBundleOfferPrice, getEffectiveBookPrice } from "@/lib/catalog";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const bookId = formData.get("bookId") as string | null;
    const bundleType = formData.get("bundleType") as string | null;
    const screenshot = formData.get("screenshot") as File | null;

    // Validate exactly one of bookId or bundleType
    if ((!bookId && !bundleType) || (bookId && bundleType)) {
      return NextResponse.json(
        { error: "Specify either a book or a bundle, not both" },
        { status: 400 }
      );
    }

    // Validate bundleType
    if (bundleType && !(bundleType in BUNDLE_TYPES)) {
      return NextResponse.json({ error: "Invalid bundle type" }, { status: 400 });
    }

    // Validate screenshot
    if (!screenshot || !(screenshot instanceof File)) {
      return NextResponse.json({ error: "Screenshot is required" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(screenshot.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are allowed" },
        { status: 400 }
      );
    }

    if (screenshot.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
    }

    // Determine amount
    let amount = 0;
    if (bundleType) {
      amount = getBundleOfferPrice(bundleType) ?? BUNDLE_TYPES[bundleType as keyof typeof BUNDLE_TYPES].price;
    } else if (bookId) {
      const book = await prisma.book.findUnique({
        where: { id: bookId },
        include: { chapters: { include: { _count: { select: { questions: true } } } } },
      });
      if (!book) {
        return NextResponse.json({ error: "Book not found" }, { status: 404 });
      }
      const effectivePrice = getEffectiveBookPrice(book);
      if (effectivePrice <= 0) {
        return NextResponse.json({ error: "This book is not available for purchase" }, { status: 400 });
      }
      amount = effectivePrice;
    }

    // Check for duplicate pending purchase
    const existing = await prisma.purchase.findFirst({
      where: {
        userId: session.user.id,
        status: "PENDING",
        ...(bookId ? { bookId } : { bundleType }),
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You already have a pending purchase for this item" },
        { status: 409 }
      );
    }

    // Save screenshot
    const ext = MIME_TO_EXT[screenshot.type] ?? "jpg";
    const filename = `${session.user.id}-${Date.now()}.${ext}`;
    const uploadsBase = process.env.UPLOADS_DIR ?? path.join(process.cwd(), "uploads");
    const uploadDir = path.join(uploadsBase, "screenshots");

    await mkdir(uploadDir, { recursive: true });

    const bytes = new Uint8Array(await screenshot.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), bytes);

    const screenshotUrl = `/api/uploads/screenshots/${filename}`;

    // Create purchase
    const purchase = await prisma.purchase.create({
      data: {
        userId: session.user.id,
        bookId: bookId || null,
        bundleType: bundleType || null,
        amount,
        screenshotUrl,
      },
    });

    return NextResponse.json({ purchase }, { status: 201 });
  } catch (err) {
    console.error("Purchase creation error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const purchases = await prisma.purchase.findMany({
      where: { userId: session.user.id },
      include: {
        book: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = purchases.map((p: (typeof purchases)[number]) => ({
      id: p.id,
      bookId: p.bookId,
      bundleType: p.bundleType,
      amount: p.amount,
      status: p.status,
      screenshotUrl: p.screenshotUrl,
      rejectionNote: p.rejectionNote,
      startDate: p.startDate?.toISOString() ?? null,
      endDate: p.endDate?.toISOString() ?? null,
      createdAt: p.createdAt.toISOString(),
      approvedAt: p.approvedAt?.toISOString() ?? null,
      bookName: p.book?.name ?? null,
      bundleLabel: p.bundleType
        ? BUNDLE_TYPES[p.bundleType as keyof typeof BUNDLE_TYPES]?.label ?? p.bundleType
        : null,
    }));

    return NextResponse.json({ purchases: result });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
