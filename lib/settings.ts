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
    MDCAT_KIPS_MOCK_BUNDLE: number;
    SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE: number;
    FULL_ACCESS: number;
  };
  sirZuhaibBundlePaymentDetails: PaymentDetails;
  defaultDuration: number;
  allBooksFree: boolean;
  disabledBookIds: string[];
  promoCampaign: {
    code: string;
    label: string;
    message: string;
    discountPercent: number;
    enabled: boolean;
  };
}

export interface PaymentDetails {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
}

let cache: { value: Awaited<ReturnType<typeof fetchSettings>>; expiresAt: number } | null = null;

async function fetchSettings() {
  const rows = await prisma.siteSetting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));
  let disabledBookIds: string[] = [];
  try {
    const raw = map.get("disabled_book_ids");
    const parsed = raw ? JSON.parse(raw) : [];
    disabledBookIds = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    disabledBookIds = [];
  }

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
      MDCAT_KIPS_MOCK_BUNDLE: Number(map.get("mdcat_kips_mock_bundle_price") ?? BUNDLE_TYPES.MDCAT_KIPS_MOCK_BUNDLE.price),
      SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE: Number(
        map.get("sir_zuhaib_complete_physics_bundle_price") ?? BUNDLE_TYPES.SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE.price
      ),
      FULL_ACCESS: Number(map.get("full_access_price") ?? BUNDLE_TYPES.FULL_ACCESS.price),
    },
    sirZuhaibBundlePaymentDetails: {
      bankName: map.get("sir_zuhaib_bundle_bank_name") ?? "",
      accountTitle: map.get("sir_zuhaib_bundle_account_title") ?? "",
      accountNumber: map.get("sir_zuhaib_bundle_account_number") ?? "",
    },
    defaultDuration: Number(map.get("default_access_duration_days") ?? DEFAULT_ACCESS_DURATION_DAYS),
    allBooksFree: map.get("all_books_free") === "true",
    disabledBookIds,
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

export function resolvePaymentDetails(
  siteSettings: SiteSettings,
  book?: {
    paymentBankName?: string | null;
    paymentAccountTitle?: string | null;
    paymentAccountNumber?: string | null;
  } | null
): PaymentDetails {
  return {
    bankName: book?.paymentBankName?.trim() || siteSettings.bankDetails.bankName,
    accountTitle: book?.paymentAccountTitle?.trim() || siteSettings.bankDetails.accountTitle,
    accountNumber: book?.paymentAccountNumber?.trim() || siteSettings.bankDetails.accountNumber,
  };
}

export function resolveBundlePaymentDetails(
  siteSettings: SiteSettings,
  bundleType?: string | null
): PaymentDetails {
  if (bundleType === "SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE") {
    return {
      bankName: siteSettings.sirZuhaibBundlePaymentDetails.bankName || siteSettings.bankDetails.bankName,
      accountTitle: siteSettings.sirZuhaibBundlePaymentDetails.accountTitle || siteSettings.bankDetails.accountTitle,
      accountNumber: siteSettings.sirZuhaibBundlePaymentDetails.accountNumber || siteSettings.bankDetails.accountNumber,
    };
  }

  return siteSettings.bankDetails;
}
