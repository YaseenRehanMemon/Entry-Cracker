import { getSiteSettings, type SiteSettings } from "@/lib/settings";
import {
  clampDiscountPercent,
  normalizePromoCode,
  type ActivePromoCampaign,
} from "@/lib/promo";

export function getActivePromoCampaign(settings: SiteSettings): ActivePromoCampaign | null {
  const code = normalizePromoCode(settings.promoCampaign.code);
  const discountPercent = clampDiscountPercent(settings.promoCampaign.discountPercent);

  if (!settings.promoCampaign.enabled || !code || discountPercent <= 0) {
    return null;
  }

  return {
    code,
    label: settings.promoCampaign.label.trim() || code,
    message:
      settings.promoCampaign.message.trim() ||
      `${discountPercent}% off all bundles unlocked. Let's crack it.`,
    discountPercent,
  };
}

export function resolvePromoCampaign(
  inputCode: string | null | undefined,
  settings: SiteSettings
) {
  const activePromo = getActivePromoCampaign(settings);
  const normalizedCode = normalizePromoCode(inputCode);

  if (!activePromo || !normalizedCode) {
    return null;
  }

  return activePromo.code === normalizedCode ? activePromo : null;
}

export async function getResolvedPromoCampaign(inputCode: string | null | undefined) {
  const settings = await getSiteSettings();
  return resolvePromoCampaign(inputCode, settings);
}
