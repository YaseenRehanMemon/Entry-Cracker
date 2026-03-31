"use client";

import { TicketPercent } from "lucide-react";
import { usePromo } from "@/components/providers/PromoProvider";
import { cn } from "@/lib/utils";

interface ActivePromoBannerProps {
  className?: string;
}

export default function ActivePromoBanner({ className }: ActivePromoBannerProps) {
  const { promo } = usePromo();

  if (!promo) return null;

  return (
    <div
      className={cn(
        "rounded-2xl border border-accent/25 bg-[linear-gradient(135deg,rgba(20,74,196,0.12),rgba(14,165,233,0.08))] px-5 py-4",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
          <TicketPercent className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
            {promo.label}
          </p>
          <p className="mt-1 text-body font-semibold text-text-primary">
            {promo.discountPercent}% off all bundles is unlocked on this device.
          </p>
          <p className="mt-1 text-body-sm text-text-secondary">{promo.message}</p>
        </div>
      </div>
    </div>
  );
}
