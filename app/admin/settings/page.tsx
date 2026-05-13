"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Loader2, Save, CheckCircle2 } from "lucide-react";
import PromoManager from "@/components/admin/PromoManager";

interface BookPrice {
  id: string;
  name: string;
  slug?: string;
  price: number;
  isEnabled?: boolean;
  type?: string;
  isComingSoon: boolean;
  paymentBankName?: string | null;
  paymentAccountTitle?: string | null;
  paymentAccountNumber?: string | null;
}

export default function AdminSettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  // Bank details
  const [bankName, setBankName] = useState("");
  const [accountTitle, setAccountTitle] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  // Bundle prices
  const [mdcatPrice, setMdcatPrice] = useState(0);
  const [ecatPrice, setEcatPrice] = useState(0);
  const [netPrice, setNetPrice] = useState(0);
  const [sirZuhaibBundlePrice, setSirZuhaibBundlePrice] = useState(0);
  const [fullAccessPrice, setFullAccessPrice] = useState(0);
  const [sirZuhaibBundleBankName, setSirZuhaibBundleBankName] = useState("");
  const [sirZuhaibBundleAccountTitle, setSirZuhaibBundleAccountTitle] = useState("");
  const [sirZuhaibBundleAccountNumber, setSirZuhaibBundleAccountNumber] = useState("");

  // Duration
  const [defaultDuration, setDefaultDuration] = useState(365);
  const [allBooksFree, setAllBooksFree] = useState(false);

  // Book prices
  const [books, setBooks] = useState<BookPrice[]>([]);

  useEffect(() => {
    if (session && session.user?.role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [session, router]);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch("/api/admin/settings");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.error || "Failed to load admin settings");
        }

        if (!data?.bankDetails || !data?.bundlePrices) {
          throw new Error("Admin settings response is incomplete");
        }

        setBankName(data.bankDetails.bankName ?? "");
        setAccountTitle(data.bankDetails.accountTitle ?? "");
        setAccountNumber(data.bankDetails.accountNumber ?? "");
        setMdcatPrice(Number(data.bundlePrices.MDCAT_BUNDLE ?? 0));
        setEcatPrice(Number(data.bundlePrices.ECAT_BUNDLE ?? 0));
        setNetPrice(Number(data.bundlePrices.NET_BUNDLE ?? 0));
        setSirZuhaibBundlePrice(Number(data.bundlePrices.SIR_ZUHAIB_COMPLETE_PHYSICS_BUNDLE ?? 0));
        setFullAccessPrice(Number(data.bundlePrices.FULL_ACCESS ?? 0));
        setSirZuhaibBundleBankName(data.sirZuhaibBundlePaymentDetails?.bankName ?? "");
        setSirZuhaibBundleAccountTitle(data.sirZuhaibBundlePaymentDetails?.accountTitle ?? "");
        setSirZuhaibBundleAccountNumber(data.sirZuhaibBundlePaymentDetails?.accountNumber ?? "");
        setDefaultDuration(Number(data.defaultDuration ?? 365));
        setAllBooksFree(Boolean(data.allBooksFree));
        setBooks(Array.isArray(data.books) ? data.books : []);
      } catch (err) {
        console.error("[AdminSettings] fetch failed:", err);
        toast(err instanceof Error ? err.message : "Failed to load admin settings", "error");
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [toast]);

  const saveSection = async (section: string, payload: Record<string, string | number> | null, bookPrices?: BookPrice[]) => {
    setSaving(section);
    setSaved(null);
    
    const body: {
      settings?: Record<string, string | number>;
      bookPrices?: Array<{
        id: string;
        price: number;
        isEnabled?: boolean;
        isComingSoon?: boolean;
        paymentBankName?: string;
        paymentAccountTitle?: string;
        paymentAccountNumber?: string;
      }>;
    } = {};
    if (payload) body.settings = payload;
    if (bookPrices) {
      body.bookPrices = bookPrices.map((b) => ({
        id: b.id,
        price: b.price,
        isEnabled: b.isEnabled ?? true,
        isComingSoon: b.isComingSoon,
        paymentBankName: b.paymentBankName ?? "",
        paymentAccountTitle: b.paymentAccountTitle ?? "",
        paymentAccountNumber: b.paymentAccountNumber ?? "",
      }));
    }
    
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok) {
        setSaved(section);
        toast("Settings saved successfully!", "success");
        setTimeout(() => setSaved(null), 3000);
      } else {
        toast(data.error || "Failed to save settings", "error");
      }
    } catch (err) {
      console.error("[AdminSettings] Save error:", err);
      toast("Network error. Please try again.", "error");
    }
    setSaving(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  const inputClass =
    "w-full h-9 px-3 rounded-md border border-border-default bg-surface-secondary text-body-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent";
  const labelClass = "block text-body-sm font-medium text-text-primary mb-1";
  const canConfigureSirZuhaibBookPayment = (book: Pick<BookPrice, "slug" | "name">) => {
    const slug = book.slug?.trim().toLowerCase();
    const name = book.name.trim().toLowerCase();

    return (
      slug === "sir-zohaib-physics-mcqs" ||
      slug === "sir-zohaib-physics-notes" ||
      name === "sir zuhaib physics mcqs" ||
      name === "sir zuhaib physics notes"
    );
  };

  return (
    <div className="space-y-8">
      <h1 className="text-h1 text-text-primary">Settings</h1>

      {/* Bank Details */}
      <section className="border border-border-default rounded-lg p-5 space-y-4">
        <h2 className="text-h3 text-text-primary">Bank Details</h2>
        <p className="text-body-sm text-text-secondary">Payment info shown to users during purchase.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Bank / Wallet Name</label>
            <input className={inputClass} value={bankName} onChange={(e) => setBankName(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Account Title</label>
            <input className={inputClass} value={accountTitle} onChange={(e) => setAccountTitle(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Account Number</label>
            <input className={inputClass} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
          </div>
        </div>
        <Button
          size="sm"
          loading={saving === "bank"}
          variant={saved === "bank" ? "primary" : "secondary"}
          onClick={() =>
            saveSection("bank", {
              bank_name: bankName,
              account_title: accountTitle,
              account_number: accountNumber,
            })
          }
        >
          {saved === "bank" ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
          {saved === "bank" ? "Saved!" : "Save Bank Details"}
        </Button>
      </section>

      {/* Bundle Pricing */}
      <section className="border border-border-default rounded-lg p-5 space-y-4">
        <h2 className="text-h3 text-text-primary">Bundle Pricing</h2>
        <p className="text-body-sm text-text-secondary">Prices for bundle packages (in PKR).</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <div>
            <label className={labelClass}>MDCAT Bundle (Rs.)</label>
            <input
              type="number"
              className={inputClass}
              value={mdcatPrice}
              onChange={(e) => setMdcatPrice(Number(e.target.value))}
              min={0}
            />
          </div>
          <div>
            <label className={labelClass}>ECAT Bundle (Rs.)</label>
            <input
              type="number"
              className={inputClass}
              value={ecatPrice}
              onChange={(e) => setEcatPrice(Number(e.target.value))}
              min={0}
            />
          </div>
          <div>
            <label className={labelClass}>NET Bundle (Rs.)</label>
            <input
              type="number"
              className={inputClass}
              value={netPrice}
              onChange={(e) => setNetPrice(Number(e.target.value))}
              min={0}
            />
          </div>
          <div>
            <label className={labelClass}>Sir Zuhaib Physics Bundle (Rs.)</label>
            <input
              type="number"
              className={inputClass}
              value={sirZuhaibBundlePrice}
              onChange={(e) => setSirZuhaibBundlePrice(Number(e.target.value))}
              min={0}
            />
          </div>
          <div>
            <label className={labelClass}>Full Access (Rs.)</label>
            <input
              type="number"
              className={inputClass}
              value={fullAccessPrice}
              onChange={(e) => setFullAccessPrice(Number(e.target.value))}
              min={0}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Sir Zuhaib Bundle Bank / Wallet</label>
            <input
              className={inputClass}
              value={sirZuhaibBundleBankName}
              onChange={(e) => setSirZuhaibBundleBankName(e.target.value)}
              placeholder="Uses global bank details if empty"
            />
          </div>
          <div>
            <label className={labelClass}>Sir Zuhaib Bundle Account Title</label>
            <input
              className={inputClass}
              value={sirZuhaibBundleAccountTitle}
              onChange={(e) => setSirZuhaibBundleAccountTitle(e.target.value)}
              placeholder="Uses global account title if empty"
            />
          </div>
          <div>
            <label className={labelClass}>Sir Zuhaib Bundle Account Number</label>
            <input
              className={inputClass}
              value={sirZuhaibBundleAccountNumber}
              onChange={(e) => setSirZuhaibBundleAccountNumber(e.target.value)}
              placeholder="Uses global account number if empty"
            />
          </div>
        </div>
        <Button
          size="sm"
          loading={saving === "bundles"}
          variant={saved === "bundles" ? "primary" : "secondary"}
          onClick={() =>
            saveSection("bundles", {
              mdcat_bundle_price: String(mdcatPrice),
              ecat_bundle_price: String(ecatPrice),
              net_bundle_price: String(netPrice),
              sir_zuhaib_complete_physics_bundle_price: String(sirZuhaibBundlePrice),
              sir_zuhaib_bundle_bank_name: sirZuhaibBundleBankName,
              sir_zuhaib_bundle_account_title: sirZuhaibBundleAccountTitle,
              sir_zuhaib_bundle_account_number: sirZuhaibBundleAccountNumber,
              full_access_price: String(fullAccessPrice),
            })
          }
        >
          {saved === "bundles" ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
          {saved === "bundles" ? "Saved!" : "Save Bundle Prices"}
        </Button>
      </section>

      {/* Access Duration */}
      <section className="border border-border-default rounded-lg p-5 space-y-4">
        <h2 className="text-h3 text-text-primary">Default Access Duration</h2>
        <p className="text-body-sm text-text-secondary">How many days access lasts after purchase approval.</p>
        <div className="max-w-xs">
          <label className={labelClass}>Duration (days)</label>
          <input
            type="number"
            className={inputClass}
            value={defaultDuration}
            onChange={(e) => setDefaultDuration(Number(e.target.value))}
            min={1}
          />
        </div>
        <Button
          size="sm"
          loading={saving === "duration"}
          variant={saved === "duration" ? "primary" : "secondary"}
          onClick={() =>
            saveSection("duration", {
              default_access_duration_days: String(defaultDuration),
            })
          }
        >
          {saved === "duration" ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
          {saved === "duration" ? "Saved!" : "Save Duration"}
        </Button>
      </section>

      <PromoManager />

      {/* Global Promotion */}
      <section className="border border-border-default rounded-lg p-5 space-y-4">
        <h2 className="text-h3 text-text-primary">Global Promotion</h2>
        <p className="text-body-sm text-text-secondary">Enable this to make all books free for everyone on the platform. Turning it off restores original access rules.</p>
        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={allBooksFree}
              onChange={(e) => setAllBooksFree(e.target.checked)}
            />
            <div className="w-11 h-6 bg-surface-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            <span className="ml-3 text-body-sm font-medium text-text-primary">
              All Books Free Mode
            </span>
          </label>
        </div>
        <Button
          size="sm"
          loading={saving === "promo"}
          variant={saved === "promo" ? "primary" : "secondary"}
          onClick={() =>
            saveSection("promo", {
              all_books_free: String(allBooksFree),
            })
          }
        >
          {saved === "promo" ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
          {saved === "promo" ? "Saved!" : "Update Promotion Mode"}
        </Button>
      </section>

      {/* Book Prices */}
      <section className="border border-border-default rounded-lg p-5 space-y-4">
        <h2 className="text-h3 text-text-primary">Book Prices</h2>
        <p className="text-body-sm text-text-secondary">Individual book prices (in PKR). Disable a book to remove it from the website library/storefront. Payment override fields are optional and fall back to global bank details if left empty.</p>
        <div className="border border-border-default rounded-md overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Book</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium w-32">Storefront</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium w-28">Price (Rs.)</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Payment Override</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium w-28">Coming Soon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {books.map((book, i) => (
                <tr key={book.id}>
                  <td className="px-4 py-2.5">
                    <div className="text-body-sm text-text-primary">{book.name}</div>
                    {book.type ? <div className="text-caption text-text-tertiary mt-0.5">{book.type}</div> : null}
                  </td>
                  <td className="px-4 py-2.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={book.isEnabled ?? true}
                        onChange={(e) => {
                          const updated = [...books];
                          updated[i] = { ...book, isEnabled: e.target.checked };
                          setBooks(updated);
                        }}
                        className="w-4 h-4 rounded border-border-default text-accent focus:ring-accent"
                      />
                      <span className="text-caption text-text-secondary">{(book.isEnabled ?? true) ? "Enabled" : "Disabled"}</span>
                    </label>
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="number"
                      className="h-8 w-24 px-2 rounded border border-border-default bg-surface-secondary text-body-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                      value={book.price}
                      onChange={(e) => {
                        const updated = [...books];
                        updated[i] = { ...book, price: Number(e.target.value) };
                        setBooks(updated);
                      }}
                      min={0}
                    />
                  </td>
                  <td className="px-4 py-2.5 min-w-[320px]">
                    {canConfigureSirZuhaibBookPayment(book) ? (
                      <div className="grid grid-cols-1 gap-2">
                        <input
                          className="h-8 px-2 rounded border border-border-default bg-surface-secondary text-body-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                          value={book.paymentBankName ?? ""}
                          onChange={(e) => {
                            const updated = [...books];
                            updated[i] = { ...book, paymentBankName: e.target.value };
                            setBooks(updated);
                          }}
                          placeholder="Bank / Wallet name"
                        />
                        <input
                          className="h-8 px-2 rounded border border-border-default bg-surface-secondary text-body-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                          value={book.paymentAccountTitle ?? ""}
                          onChange={(e) => {
                            const updated = [...books];
                            updated[i] = { ...book, paymentAccountTitle: e.target.value };
                            setBooks(updated);
                          }}
                          placeholder="Account title"
                        />
                        <input
                          className="h-8 px-2 rounded border border-border-default bg-surface-secondary text-body-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                          value={book.paymentAccountNumber ?? ""}
                          onChange={(e) => {
                            const updated = [...books];
                            updated[i] = { ...book, paymentAccountNumber: e.target.value };
                            setBooks(updated);
                          }}
                          placeholder="Account number"
                        />
                      </div>
                    ) : (
                      <p className="text-caption text-text-tertiary">
                        Uses global payment details.
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={book.isComingSoon}
                        onChange={(e) => {
                          const updated = [...books];
                          updated[i] = { ...book, isComingSoon: e.target.checked };
                          setBooks(updated);
                        }}
                        className="w-4 h-4 rounded border-border-default text-accent focus:ring-accent"
                      />
                      <span className="text-caption text-text-secondary">{book.isComingSoon ? "Yes" : "No"}</span>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button
          size="sm"
          loading={saving === "books"}
          variant={saved === "books" ? "primary" : "secondary"}
          onClick={() => saveSection("books", null, books)}
        >
          {saved === "books" ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
          {saved === "books" ? "Saved!" : "Save Book Prices"}
        </Button>
      </section>
    </div>
  );
}
