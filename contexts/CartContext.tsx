"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import PurchaseModal from "@/components/purchase/PurchaseModal";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  type: "book" | "flp";
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  hasItem: (id: string) => boolean;
  total: number;
  openCheckout: (
    item: CartItem | CartItem[],
    bundleType?: string,
    offerType?: string
  ) => void;
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string } | null;
  setBankDetails: (details: { bankName: string; accountTitle: string; accountNumber: string }) => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [modal, setModal] = useState<{
    open: boolean;
    itemName: string;
    price: number;
    bookId?: string;
    bookIds?: string[];
    bookItems?: Array<{ id: string; name: string; price: number }>;
    bundleType?: string;
  }>({ open: false, itemName: "", price: 0 });
  const [bankDetails, setBankDetails] = useState<{
    bankName: string;
    accountTitle: string;
    accountNumber: string;
  } | null>(null);

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === item.id)) return prev;
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const hasItem = useCallback((id: string) => items.some((i) => i.id === id), [items]);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  const openCheckout = useCallback(
    (
      itemOrItems: CartItem | CartItem[],
      bundleType?: string,
      offerType?: string
    ) => {
      const itemList = Array.isArray(itemOrItems) ? itemOrItems : [itemOrItems];

      if (bundleType) {
        setModal({
          open: true,
          itemName: bundleType === "FULL_ACCESS" ? "Full Access" : `${bundleType.replace("_BUNDLE", "")} Pack`,
          price: 0,
          bundleType,
        });
        return;
      }

      if (offerType === "FULL_ACCESS") {
        setModal({
          open: true,
          itemName: "Full Access",
          price: 0,
          bundleType: "FULL_ACCESS",
        });
        return;
      }

      const itemName =
        itemList.length === 1 ? itemList[0].name : `${itemList.length} selected items`;
      const price = itemList.reduce((sum, i) => sum + i.price, 0);

      setModal({
        open: true,
        itemName,
        price,
        bookId: itemList.length === 1 ? itemList[0].id : undefined,
        bookIds: itemList.length > 1 ? itemList.map((i) => i.id) : undefined,
        bookItems: itemList.map((i) => ({ id: i.id, name: i.name, price: i.price })),
      });
    },
    []
  );

  const handleCloseModal = useCallback(() => {
    setModal((prev) => ({ ...prev, open: false }));
  }, []);

  const handlePurchaseSuccess = useCallback(async () => {
    const purchasedIds = modal.bookIds ?? (modal.bookId ? [modal.bookId] : []);
    setItems((prev) => prev.filter((item) => !purchasedIds.includes(item.id)));
    handleCloseModal();
  }, [modal.bookId, modal.bookIds, handleCloseModal]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        clearCart,
        hasItem,
        total,
        openCheckout,
        bankDetails,
        setBankDetails,
      }}
    >
      {children}
      {bankDetails && (
        <PurchaseModal
          open={modal.open}
          onClose={handleCloseModal}
          onSuccess={handlePurchaseSuccess}
          itemName={modal.itemName}
          price={modal.price}
          bookId={modal.bookId}
          bookIds={modal.bookIds}
          bookItems={modal.bookItems}
          bundleType={modal.bundleType}
          bankDetails={bankDetails}
        />
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}