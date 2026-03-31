export const PROMO_STORAGE_KEY = "mcq360_active_promo_code";

export interface ActivePromoCampaign {
  code: string;
  label: string;
  message: string;
  discountPercent: number;
}

export function clampDiscountPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function normalizePromoCode(code: string | null | undefined) {
  return code?.trim().toUpperCase() ?? "";
}

export function applyPromoDiscount(amount: number, promo: ActivePromoCampaign | null) {
  if (!promo) return amount;
  return Math.max(0, Math.round(amount * (100 - promo.discountPercent) / 100));
}
