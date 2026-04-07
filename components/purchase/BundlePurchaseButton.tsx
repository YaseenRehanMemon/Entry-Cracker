"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import { BUNDLE_TYPES } from "@/lib/constants";

interface BundlePurchaseButtonProps {
  bundleType: keyof typeof BUNDLE_TYPES | "FULL_ACCESS";
  isLoggedIn: boolean;
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
  bankDetailsOverride?: { bankName: string; accountTitle: string; accountNumber: string };
  price: number;
  mode?: "view" | "purchase";
  label?: string;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function BundlePurchaseButton({
  bundleType,
  isLoggedIn,
  bankDetails,
  bankDetailsOverride,
  price,
  mode = "purchase",
  label,
  variant = "primary",
  size = "md",
  className,
}: BundlePurchaseButtonProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);

  const bundle = BUNDLE_TYPES[bundleType];
  const displayLabel = label ?? bundle.label;
  const libraryHref =
    bundleType === "FULL_ACCESS"
      ? "/library?offer=FULL_ACCESS"
      : `/library?bundleType=${bundleType}`;
  const checkoutHref =
    bundleType === "FULL_ACCESS"
      ? "/library?offer=FULL_ACCESS&checkout=1"
      : `/library?bundleType=${bundleType}&checkout=1`;

  const handleClick = () => {
    if (mode === "view") {
      if (!isLoggedIn) {
        router.push(`/login?callbackUrl=${encodeURIComponent(libraryHref)}`);
        return;
      }

      router.push(libraryHref);
      return;
    }

    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=${encodeURIComponent(checkoutHref)}`);
      return;
    }

    setModalOpen(true);
  };

  const handlePurchaseSuccess = async () => {
    setModalOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={handleClick}>
        {displayLabel}
      </Button>

      <PurchaseModal
        open={mode === "purchase" && modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handlePurchaseSuccess}
        itemName={displayLabel}
        price={price}
        bundleType={bundleType}
        bankDetails={bankDetailsOverride ?? bankDetails}
      />
    </>
  );
}
