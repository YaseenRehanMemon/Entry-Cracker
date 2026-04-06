import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod/v4";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { clampDiscountPercent, normalizePromoCode } from "@/lib/promo";

const promoPayloadSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(1),
  label: z.string().min(1),
  message: z.string().min(1),
  discountPercent: z.number().int().min(1).max(100),
  enabled: z.boolean(),
});

async function requireAdmin() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return null;
  }

  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const promos = await prisma.promoCode.findMany({
    orderBy: [{ enabled: "desc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({
    promos: promos.map((promo) => ({
      id: promo.id,
      code: promo.code,
      label: promo.label,
      message: promo.message,
      discountPercent: promo.discountPercent,
      enabled: promo.enabled,
      createdAt: promo.createdAt.toISOString(),
      updatedAt: promo.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = promoPayloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const data = parsed.data;
  const code = normalizePromoCode(data.code);

  if (!code) {
    return NextResponse.json({ error: "Promo code is required" }, { status: 400 });
  }

  try {
    const promo = await prisma.promoCode.create({
      data: {
        code,
        label: data.label.trim(),
        message: data.message.trim(),
        discountPercent: clampDiscountPercent(data.discountPercent),
        enabled: data.enabled,
      },
    });

    return NextResponse.json({ promo }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Promo code already exists" }, { status: 409 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = promoPayloadSchema.extend({ id: z.string().min(1) }).safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const data = parsed.data;
  const code = normalizePromoCode(data.code);

  try {
    const promo = await prisma.promoCode.update({
      where: { id: data.id },
      data: {
        code,
        label: data.label.trim(),
        message: data.message.trim(),
        discountPercent: clampDiscountPercent(data.discountPercent),
        enabled: data.enabled,
      },
    });

    return NextResponse.json({ promo });
  } catch {
    return NextResponse.json({ error: "Unable to update promo code" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Promo id is required" }, { status: 400 });
  }

  try {
    await prisma.promoCode.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Promo not found" }, { status: 404 });
  }
}
