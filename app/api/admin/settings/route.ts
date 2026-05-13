import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";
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
      prisma.$queryRaw<Array<{
        id: string;
        name: string;
        slug: string;
        price: number;
        isComingSoon: boolean;
        type: string;
        paymentBankName: string | null;
        paymentAccountTitle: string | null;
        paymentAccountNumber: string | null;
      }>>(Prisma.sql`
        SELECT
          id,
          name,
          slug,
          price,
          "isComingSoon",
          type,
          "paymentBankName",
          "paymentAccountTitle",
          "paymentAccountNumber"
        FROM "Book"
        ORDER BY name ASC
      `),
    ]);

    const disabledIds = new Set(settings.disabledBookIds);

    return NextResponse.json({
      ...settings,
      books: books.map((book) => ({
        ...book,
        isEnabled: !disabledIds.has(book.id),
      })),
    });
  } catch (error) {
    console.error("[GET /api/admin/settings]", error);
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
  "sir_zuhaib_complete_physics_bundle_price",
  "sir_zuhaib_bundle_bank_name",
  "sir_zuhaib_bundle_account_title",
  "sir_zuhaib_bundle_account_number",
  "full_access_price",
  "default_access_duration_days",
  "all_books_free",
  "promo_code",
  "promo_label",
  "promo_message",
  "promo_discount_percent",
  "promo_enabled",
  "disabled_book_ids",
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
        prisma.$executeRaw(Prisma.sql`
          UPDATE "Book"
          SET
            price = ${Math.max(0, Math.round(bp.price))},
            "isComingSoon" = ${bp.isComingSoon ?? false},
            "paymentBankName" = ${bp.paymentBankName?.trim() || null},
            "paymentAccountTitle" = ${bp.paymentAccountTitle?.trim() || null},
            "paymentAccountNumber" = ${bp.paymentAccountNumber?.trim() || null}
          WHERE id = ${bp.id}
        `)
      );
      await Promise.all(updates);

      const disabledBookIds = bookPrices
        .filter((book) => book.isEnabled === false)
        .map((book) => book.id);

      await prisma.siteSetting.upsert({
        where: { key: "disabled_book_ids" },
        update: { value: JSON.stringify(disabledBookIds) },
        create: { key: "disabled_book_ids", value: JSON.stringify(disabledBookIds) },
      });
    }

    invalidateSettingsCache();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[PATCH /api/admin/settings]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
