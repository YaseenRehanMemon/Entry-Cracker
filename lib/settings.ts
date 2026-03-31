import { prisma } from "@/lib/db";
import { BANK_DETAILS, BUNDLE_TYPES, DEFAULT_ACCESS_DURATION_DAYS } from "@/lib/constants";

export interface SiteSettings {
  bankDetails: {
    bankName: string;
    accountTitle: string;
    accountNumber: string;
  };
  bundlePrices: {
    MDCAT_BUNDLE: number;
    ECAT_BUNDLE: number;
    NET_BUNDLE: number;
    FULL_ACCESS: number;
  };
  defaultDuration: number;
  allBooksFree: boolean;
  promoCampaign: {
    code: string;
    label: string;
    message: string;
    discountPercent: number;
    enabled: boolean;
  };
}

let cache: { value: Awaited<ReturnType<typeof fetchSettings>>; expiresAt: number } | null = null;

async function fetchSettings() {
  const rows = await prisma.siteSetting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));

  return {
    bankDetails: {
      bankName: map.get("bank_name") ?? BANK_DETAILS.bankName,
      accountTitle: map.get("account_title") ?? BANK_DETAILS.accountTitle,
      accountNumber: map.get("account_number") ?? BANK_DETAILS.accountNumber,
    },
    bundlePrices: {
      MDCAT_BUNDLE: Number(map.get("mdcat_bundle_price") ?? BUNDLE_TYPES.MDCAT_BUNDLE.price),
      ECAT_BUNDLE: Number(map.get("ecat_bundle_price") ?? BUNDLE_TYPES.ECAT_BUNDLE.price),
      NET_BUNDLE: Number(map.get("net_bundle_price") ?? BUNDLE_TYPES.NET_BUNDLE.price),
      FULL_ACCESS: Number(map.get("full_access_price") ?? BUNDLE_TYPES.FULL_ACCESS.price),
    },
    defaultDuration: Number(map.get("default_access_duration_days") ?? DEFAULT_ACCESS_DURATION_DAYS),
    allBooksFree: map.get("all_books_free") === "true",
    promoCampaign: {
      code: map.get("promo_code") ?? "",
      label: map.get("promo_label") ?? "",
      message: map.get("promo_message") ?? "",
      discountPercent: Number(map.get("promo_discount_percent") ?? 0),
      enabled: map.get("promo_enabled") === "true",
    },
  };
}

export async function getSiteSettings() {
  const now = Date.now();
  const ttl = Number(process.env.SETTINGS_CACHE_TTL_MS ?? 60_000);
  if (cache && now < cache.expiresAt) return cache.value;
  const value = await fetchSettings();
  cache = { value, expiresAt: now + ttl };
  return value;
}

export function invalidateSettingsCache() {
  cache = null;
}
