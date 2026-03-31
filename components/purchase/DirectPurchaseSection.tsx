"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import PurchaseModal from "@/components/purchase/PurchaseModal";
import { ShoppingCart, X } from "lucide-react";

interface DirectPurchaseSectionProps {
  bookId: string;
  bookName: string;
  price: number;
  type: "book" | "flp";
  isLoggedIn: boolean;
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
  hasAccess?: boolean;
  pending?: boolean;
  showAddToCart?: boolean;
  addToCartUrl?: string;
  onAddToCart?: () => void;
  isInCart?: boolean;
}

export default function DirectPurchaseSection({
  bookId,
  bookName,
  price,
  type,
  isLoggedIn,
  bankDetails,
  hasAccess = false,
  pending = false,
  showAddToCart = false,
  addToCartUrl,
  onAddToCart,
  isInCart = false,
}: DirectPurchaseSectionProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);

  const handleDirectPurchase = () => {
    if (!isLoggedIn) {
      const callback = `/library?bookId=${bookId}&checkout=1`;
      router.push(`/login?callbackUrl=${encodeURIComponent(callback)}`);
      return;
    }
    setModalOpen(true);
  };

  const handleAddToCart = () => {
    if (addToCartUrl) {
      router.push(addToCartUrl);
    } else if (onAddToCart) {
      onAddToCart();
    }
  };

  const handlePurchaseSuccess = async () => {
    setModalOpen(false);
    router.refresh();
  };

  if (hasAccess) {
    return null;
  }

  if (pending) {
    return (
      <div className="flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-border-default bg-surface-secondary text-text-secondary font-semibold">
        Purchase pending
      </div>
    );
  }

  return (
    <>
      <div className="flex gap-2">
        {showAddToCart && (addToCartUrl || onAddToCart) && (
          <Button
            variant={isInCart ? "primary" : "secondary"}
            onClick={handleAddToCart}
            className="flex-1"
          >
            {isInCart ? (
              <>
                <X className="h-4 w-4" />
                Remove
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </Button>
        )}
        <Button className="flex-1" onClick={handleDirectPurchase}>
          {isLoggedIn
            ? type === "flp"
              ? "Unlock FLP"
              : "Buy Now"
            : "Login to Unlock"}
        </Button>
      </div>

      <PurchaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handlePurchaseSuccess}
        itemName={bookName}
        price={price}
        bookId={bookId}
        bankDetails={bankDetails}
      />
    </>
  );
}