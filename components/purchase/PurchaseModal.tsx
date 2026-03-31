"use client";

import { useState, useRef, useEffect } from "react";
import Button from "@/components/ui/Button";
import { usePromo } from "@/components/providers/PromoProvider";
import { applyPromoDiscount } from "@/lib/promo";
import { X, Copy, Check, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import useFocusTrap from "@/hooks/useFocusTrap";

type Step = "form" | "success";

interface PurchaseModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void | Promise<void>;
  itemName: string;
  price: number;
  bookId?: string;
  bookIds?: string[];
  bookItems?: Array<{ id: string; name: string; price: number }>;
  bundleType?: string;
  bankDetails: { bankName: string; accountTitle: string; accountNumber: string };
}

export default function PurchaseModal({
  open,
  onClose,
  onSuccess,
  itemName,
  price,
  bookId,
  bookIds,
  bookItems,
  bundleType,
  bankDetails,
}: PurchaseModalProps) {
  const [step, setStep] = useState<Step>("form");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const { promo, promoCode } = usePromo();
  useFocusTrap(modalRef, open);

  const effectivePrice = bundleType ? applyPromoDiscount(price, promo) : price;
  const bundleDiscountAmount = bundleType && promo ? price - effectivePrice : 0;

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => modalRef.current?.focus(), 50);
      return () => clearTimeout(id);
    }
  }, [open]);

  if (!open) return null;

  const handleCopy = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(selected.type)) {
      setError("Only JPG, PNG, and WebP images are allowed");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("File must be under 5MB");
      return;
    }

    setError(null);
    setFile(selected);
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(selected);
    previewUrlRef.current = url;
    setPreview(url);
  };

  const handleSubmit = async () => {
    if (!file) return;

    setSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      if (bookId) formData.append("bookId", bookId);
      if (bookIds && bookIds.length > 0) formData.append("bookIds", JSON.stringify(bookIds));
      if (bundleType) formData.append("bundleType", bundleType);
      if (bundleType && promoCode) formData.append("promoCode", promoCode);
      formData.append("screenshot", file);

      const res = await fetch("/api/purchases", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to submit purchase");

      if (onSuccess) {
        await onSuccess();
        handleClose();
        return;
      }

      setStep("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep("form");
    setFile(null);
    setPreview(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 sm:flex sm:items-center sm:justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />

      <div
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Purchase"
        className="relative flex flex-col w-full bg-surface-primary shadow-lg sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border-default"
        style={{ height: "100dvh" }}
      >
        <div className="shrink-0 flex items-center justify-between border-b border-border-default px-4 py-4 sm:px-5">
          <h2 className="text-h3 text-text-primary">
            {step === "success" ? "Purchase Submitted" : "Complete Purchase"}
          </h2>
          <button onClick={handleClose} className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 pb-40 sm:pb-5 sm:px-5 sm:py-5">
          {error && (
            <div className="mb-4 px-3 py-2 rounded-md bg-error-bg text-error text-body-sm font-medium">
              {error}
            </div>
          )}

          {step === "form" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-surface-tertiary">
                  <p className="text-body-sm text-text-secondary">Item</p>
                  <p className="text-body font-semibold text-text-primary mt-0.5">{itemName}</p>
                  {bookItems && bookItems.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {bookItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-3 text-body-sm text-text-secondary">
                          <span className="truncate">{item.name}</span>
                          <span className="shrink-0 text-text-primary">Rs. {item.price.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="p-4 rounded-xl bg-surface-tertiary">
                  <p className="text-body-sm text-text-secondary">Amount</p>
                  {bundleType && promo ? (
                    <>
                      <p className="text-body-sm text-text-tertiary line-through mt-0.5">Rs. {price.toLocaleString()}</p>
                      <p className="text-h2 font-bold text-accent mt-0.5">Rs. {effectivePrice.toLocaleString()}</p>
                    </>
                  ) : (
                    <p className="text-h2 font-bold text-accent mt-0.5">Rs. {effectivePrice.toLocaleString()}</p>
                  )}
                </div>
              </div>

              {bundleType && promo && (
                <div className="rounded-xl border border-accent/20 bg-accent/8 px-4 py-3">
                  <p className="text-body-sm font-semibold text-text-primary">
                    {promo.label} applied: you saved Rs. {bundleDiscountAmount.toLocaleString()} on this bundle.
                  </p>
                  <p className="mt-1 text-caption text-text-secondary">{promo.message}</p>
                </div>
              )}

              <p className="text-body-sm text-text-secondary">
                Send the payment, then upload the screenshot here. This keeps the purchase flow on one screen instead of pushing the user through multiple confirmation steps.
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-3">
                  {[
                    { label: "Bank / Wallet", value: bankDetails.bankName, field: "bank" },
                    { label: "Account Title", value: bankDetails.accountTitle, field: "title" },
                    { label: "Account Number", value: bankDetails.accountNumber, field: "number" },
                  ].map((item) => (
                    <div key={item.field} className="flex items-center justify-between p-3 rounded-xl bg-surface-tertiary">
                      <div>
                        <p className="text-caption text-text-tertiary">{item.label}</p>
                        <p className="text-body font-medium text-text-primary">{item.value}</p>
                      </div>
                      <button
                        onClick={() => handleCopy(item.value, item.field)}
                        className="p-1.5 rounded-md hover:bg-surface-hover transition-colors cursor-pointer"
                      >
                        {copied === item.field ? (
                          <Check className="h-4 w-4 text-success" />
                        ) : (
                          <Copy className="h-4 w-4 text-text-tertiary" />
                        )}
                      </button>
                    </div>
                  ))}

                  <a
                    href="https://wa.me/923058216069?text=Hi%2C%20I%20need%20help%20with%20payment%20for%20MCQ360."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 hover:bg-[#25D366]/15 transition-colors"
                  >
                    <div>
                      <p className="text-caption text-[#25D366]">WhatsApp Support</p>
                      <p className="text-body font-medium text-text-primary">0305 8216069</p>
                    </div>
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-[#25D366]">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                  </a>

                  <div className="p-3 rounded-xl bg-warning-bg">
                    <p className="text-body-sm text-warning font-medium">
                      Send exactly Rs. {effectivePrice.toLocaleString()} and upload the proof right away.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div
                    onClick={() => inputRef.current?.click()}
                    className={cn(
                      "flex min-h-44 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 transition-colors cursor-pointer sm:min-h-64 sm:p-6",
                      preview
                        ? "border-accent bg-accent-subtle/30"
                        : "border-border-default hover:border-border-strong bg-surface-tertiary"
                    )}
                  >
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={preview} alt="Screenshot preview" className="max-h-40 rounded-md object-contain sm:max-h-56" />
                    ) : (
                      <>
                        <ImageIcon className="h-8 w-8 text-text-tertiary" />
                        <p className="text-body-sm text-text-secondary text-center">
                          Click to select the payment screenshot
                        </p>
                        <p className="text-caption text-text-tertiary">JPG, PNG, or WebP · Max 5MB</p>
                      </>
                    )}
                  </div>

                  <input
                    ref={inputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {file && (
                    <p className="text-caption text-text-secondary truncate">
                      Selected: {file.name}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === "success" && (
            <div className="text-center space-y-3 py-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-success-bg flex items-center justify-center">
                <Check className="h-7 w-7 text-success" />
              </div>
              <h3 className="text-h3 text-text-primary">Purchase Submitted</h3>
              <p className="text-body-sm text-text-secondary">
                Your payment proof is under review. Approval should happen within 24 hours.
              </p>
              <Button onClick={handleClose} variant="secondary" className="w-full mt-4">
                Done
              </Button>
            </div>
          )}
        </div>

        {step === "form" && (
          <div
            className="sticky bottom-0 shrink-0 border-t border-border-default bg-surface-primary px-4 py-4 sm:px-5 sm:py-4"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 hidden sm:block">
                <p className="text-body-sm font-semibold text-text-primary">
                  Submit payment proof
                </p>
                <p className="text-caption text-text-tertiary">
                  {file ? `Ready to submit ${file.name}` : "Upload your screenshot to continue"}
                </p>
              </div>
              <Button
                onClick={handleSubmit}
                disabled={!file}
                loading={submitting}
                className="w-full sm:w-auto sm:min-w-[220px]"
              >
                {file ? "Submit Payment Proof" : "Select Screenshot Above"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
