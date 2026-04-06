import { prisma } from "@/lib/db";
import {
  clampDiscountPercent,
  normalizePromoCode,
  type ActivePromoCampaign,
} from "@/lib/promo";

function serializePromoCode(promo: {
  id: string;
  code: string;
  label: string;
  message: string;
  discountPercent: number;
}) {
  const code = normalizePromoCode(promo.code);
  const discountPercent = clampDiscountPercent(promo.discountPercent);

  return {
    id: promo.id,
    code,
    label: promo.label.trim() || code,
    message:
      promo.message.trim() ||
      `${discountPercent}% off all bundles unlocked.`,
    discountPercent,
    appliesTo: "BUNDLES" as const,
  } satisfies ActivePromoCampaign;
}

export async function getActivePromoCampaigns() {
  const promos = await prisma.promoCode.findMany({
    where: { enabled: true },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });

  return promos
    .map(serializePromoCode)
    .filter((promo) => promo.code && promo.discountPercent > 0);
}

export async function resolvePromoCampaign(inputCode: string | null | undefined) {
  const normalizedCode = normalizePromoCode(inputCode);

  if (!normalizedCode) {
    return null;
  }

  const promo = await prisma.promoCode.findUnique({
    where: { code: normalizedCode },
    select: {
      id: true,
      code: true,
      label: true,
      message: true,
      discountPercent: true,
      enabled: true,
    },
  });

  if (!promo?.enabled) {
    return null;
  }

  const serialized = serializePromoCode(promo);
  return serialized.discountPercent > 0 ? serialized : null;
}
