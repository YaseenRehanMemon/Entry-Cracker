"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import { BUNDLE_TYPES } from "@/lib/constants";
import { ShoppingCart } from "lucide-react";

interface MdcatBundleClientProps {
  bundleType: keyof typeof BUNDLE_TYPES;
  price: number;
  isLoggedIn: boolean;
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
  variant?: "primary" | "secondary";
}

export default function MdcatBundleClient({
  bundleType,
  price,
  isLoggedIn,
  bankDetails,
  variant = "primary",
}: MdcatBundleClientProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const bundle = BUNDLE_TYPES[bundleType];

  const handleBuy = () => {
    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=${encodeURIComponent("/mdcat")}`);
      return;
    }
    setModalOpen(true);
  };

  const handleSuccess = () => {
    setModalOpen(false);
    router.refresh();
  };

  if (variant === "secondary") {
    return (
      <>
        <Button size="lg" className="rounded-2xl px-10 text-lg font-bold shadow-lg shadow-accent/25" onClick={handleBuy}>
          <ShoppingCart className="h-5 w-5 mr-2" />
          Get Access for Rs. {price.toLocaleString()}
        </Button>
        <PurchaseModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSuccess={handleSuccess}
          itemName={bundle.label}
          price={price}
          bundleType={bundleType}
          bankDetails={bankDetails}
        />
      </>
    );
  }

  return (
    <>
      <div className="flex flex-col items-center gap-3">
        <Button size="lg" className="rounded-2xl px-10 text-lg font-bold shadow-lg shadow-accent/25" onClick={handleBuy}>
          <ShoppingCart className="h-5 w-5 mr-2" />
          Get All 4 Mock Tests for Rs. {price.toLocaleString()}
        </Button>
        <button
          type="button"
          className="text-sm font-semibold text-gray-400 underline-offset-4 hover:text-white hover:underline"
          onClick={() => router.push("#buy-individual")}
        >
          I only want one mock test
        </button>
      </div>
      <PurchaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleSuccess}
        itemName={bundle.label}
        price={price}
        bundleType={bundleType}
        bankDetails={bankDetails}
      />
    </>
  );
}
