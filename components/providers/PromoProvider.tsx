"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { PROMO_STORAGE_KEY, normalizePromoCode, type ActivePromoCampaign } from "@/lib/promo";

interface PromoContextValue {
  promo: ActivePromoCampaign | null;
  promoCode: string | null;
  loading: boolean;
  applying: boolean;
  applyPromoCode: (code: string) => Promise<{
    ok: boolean;
    reason: "applied" | "already_applied" | "invalid";
  }>;
  clearPromo: () => void;
}

const PromoContext = createContext<PromoContextValue>({
  promo: null,
  promoCode: null,
  loading: true,
  applying: false,
  applyPromoCode: async () => ({ ok: false, reason: "invalid" }),
  clearPromo: () => {},
});

async function fetchPromo(code: string) {
  const response = await fetch(`/api/promo?code=${encodeURIComponent(code)}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to validate promo");
  }

  return response.json() as Promise<{
    valid: boolean;
    promo: ActivePromoCampaign | null;
  }>;
}

export function PromoProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [promo, setPromo] = useState<ActivePromoCampaign | null>(null);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const requestIdRef = useRef(0);

  const clearPromo = useCallback(() => {
    localStorage.removeItem(PROMO_STORAGE_KEY);
    setPromo(null);
    setPromoCode(null);
  }, []);

  const applyPromoCode = useCallback(async (rawCode: string) => {
    const code = normalizePromoCode(rawCode);

    if (!code) {
      return { ok: false, reason: "invalid" as const };
    }

    if (promoCode === code && promo) {
      return { ok: true, reason: "already_applied" as const };
    }

    setApplying(true);

    try {
      const data = await fetchPromo(code);

      if (!data.valid || !data.promo) {
        return { ok: false, reason: "invalid" as const };
      }

      localStorage.setItem(PROMO_STORAGE_KEY, data.promo.code);
      setPromo(data.promo);
      setPromoCode(data.promo.code);
      return { ok: true, reason: "applied" as const };
    } catch {
      return { ok: false, reason: "invalid" as const };
    } finally {
      setApplying(false);
    }
  }, [promo, promoCode]);

  useEffect(() => {
    const queryPromo = normalizePromoCode(searchParams.get("promo"));
    const storedPromo = normalizePromoCode(localStorage.getItem(PROMO_STORAGE_KEY));
    const candidateCodes = [queryPromo, storedPromo].filter(Boolean);

    if (candidateCodes.length === 0) {
      setPromo(null);
      setPromoCode(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const currentRequestId = ++requestIdRef.current;

    (async () => {
      for (const code of candidateCodes) {
        const data = await fetchPromo(code);
        if (!data.valid || !data.promo) continue;
        return data.promo;
      }
      return null;
    })()
      .then((validatedPromo) => {
        if (requestIdRef.current !== currentRequestId) return;

        if (!validatedPromo) {
          clearPromo();
          setLoading(false);
          return;
        }

        localStorage.setItem(PROMO_STORAGE_KEY, validatedPromo.code);
        setPromo(validatedPromo);
        setPromoCode(validatedPromo.code);
        setLoading(false);

        if (queryPromo === validatedPromo.code) {
          const seenToastKey = `promo_toast_seen_${validatedPromo.code}`;
          if (!sessionStorage.getItem(seenToastKey)) {
            toast(validatedPromo.message, "success");
            sessionStorage.setItem(seenToastKey, "true");
          }
        }
      })
      .catch(() => {
        if (requestIdRef.current !== currentRequestId) return;
        setPromo(null);
        setPromoCode(null);
        setLoading(false);
      });
  }, [clearPromo, searchParams, toast]);

  const value = useMemo(
    () => ({ promo, promoCode, loading, applying, applyPromoCode, clearPromo }),
    [promo, promoCode, loading, applying, applyPromoCode, clearPromo]
  );

  return <PromoContext.Provider value={value}>{children}</PromoContext.Provider>;
}

export function usePromo() {
  return useContext(PromoContext);
}
