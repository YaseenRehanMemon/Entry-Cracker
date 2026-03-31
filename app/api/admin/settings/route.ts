import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSiteSettings, invalidateSettingsCache } from "@/lib/settings";
import { adminSettingsPatchSchema } from "@/lib/validations";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [settings, books] = await Promise.all([
      getSiteSettings(),
      prisma.book.findMany({
        select: { id: true, name: true, price: true, isComingSoon: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ ...settings, books });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

const SETTING_KEYS = [
  "bank_name",
  "account_title",
  "account_number",
  "mdcat_bundle_price",
  "ecat_bundle_price",
  "net_bundle_price",
  "full_access_price",
  "default_access_duration_days",
  "all_books_free",
  "promo_code",
  "promo_label",
  "promo_message",
  "promo_discount_percent",
  "promo_enabled",
];

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const parsed = adminSettingsPatchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { settings, bookPrices } = parsed.data;

    // Upsert site settings
    if (settings) {
      const upserts = Object.entries(settings)
        .filter(([key]) => SETTING_KEYS.includes(key))
        .map(([key, value]) =>
          prisma.siteSetting.upsert({
            where: { key },
            update: { value: String(value) },
            create: { key, value: String(value) },
          })
        );
      await Promise.all(upserts);
    }

    // Update book prices and coming soon status
    if (bookPrices && Array.isArray(bookPrices)) {
      const updates = bookPrices.map((bp) =>
        prisma.book.update({
          where: { id: bp.id },
          data: { 
            price: Math.max(0, Math.round(bp.price)),
            isComingSoon: bp.isComingSoon ?? false,
          },
        })
      );
      await Promise.all(updates);
    }

    invalidateSettingsCache();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
