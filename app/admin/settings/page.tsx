"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { Loader2, Save } from "lucide-react";

interface BookPrice {
  id: string;
  name: string;
  price: number;
}

export default function AdminSettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  // Bank details
  const [bankName, setBankName] = useState("");
  const [accountTitle, setAccountTitle] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  // Bundle prices
  const [mdcatPrice, setMdcatPrice] = useState(0);
  const [fullAccessPrice, setFullAccessPrice] = useState(0);

  // Duration
  const [defaultDuration, setDefaultDuration] = useState(365);

  // Book prices
  const [books, setBooks] = useState<BookPrice[]>([]);

  useEffect(() => {
    if (session && session.user?.role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [session, router]);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        setBankName(data.bankDetails.bankName);
        setAccountTitle(data.bankDetails.accountTitle);
        setAccountNumber(data.bankDetails.accountNumber);
        setMdcatPrice(data.bundlePrices.MDCAT_BUNDLE);
        setFullAccessPrice(data.bundlePrices.FULL_ACCESS);
        setDefaultDuration(data.defaultDuration);
        setBooks(data.books || []);
      })
      .catch((err) => console.error("[AdminSettings] fetch failed:", err))
      .finally(() => setLoading(false));
  }, []);

  const saveSection = async (section: string, payload: Record<string, string | number> | null, bookPrices?: BookPrice[]) => {
    setSaving(section);
    try {
      await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: payload,
          bookPrices: bookPrices?.map((b) => ({ id: b.id, price: b.price })),
        }),
      });
    } catch {}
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
          onClick={() =>
            saveSection("bank", {
              bank_name: bankName,
              account_title: accountTitle,
              account_number: accountNumber,
            })
          }
        >
          <Save className="h-3.5 w-3.5 mr-1.5" /> Save Bank Details
        </Button>
      </section>

      {/* Bundle Pricing */}
      <section className="border border-border-default rounded-lg p-5 space-y-4">
        <h2 className="text-h3 text-text-primary">Bundle Pricing</h2>
        <p className="text-body-sm text-text-secondary">Prices for bundle packages (in PKR).</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
        <Button
          size="sm"
          loading={saving === "bundles"}
          onClick={() =>
            saveSection("bundles", {
              mdcat_bundle_price: mdcatPrice,
              full_access_price: fullAccessPrice,
            })
          }
        >
          <Save className="h-3.5 w-3.5 mr-1.5" /> Save Bundle Prices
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
          onClick={() =>
            saveSection("duration", {
              default_access_duration_days: defaultDuration,
            })
          }
        >
          <Save className="h-3.5 w-3.5 mr-1.5" /> Save Duration
        </Button>
      </section>

      {/* Book Prices */}
      <section className="border border-border-default rounded-lg p-5 space-y-4">
        <h2 className="text-h3 text-text-primary">Book Prices</h2>
        <p className="text-body-sm text-text-secondary">Individual book prices (in PKR). Set to 0 for free books.</p>
        <div className="border border-border-default rounded-md overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Book</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium w-36">Price (Rs.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {books.map((book, i) => (
                <tr key={book.id}>
                  <td className="px-4 py-2.5 text-body-sm text-text-primary">{book.name}</td>
                  <td className="px-4 py-2.5">
                    <input
                      type="number"
                      className="h-8 w-28 px-2 rounded border border-border-default bg-surface-secondary text-body-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                      value={book.price}
                      onChange={(e) => {
                        const updated = [...books];
                        updated[i] = { ...book, price: Number(e.target.value) };
                        setBooks(updated);
                      }}
                      min={0}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button
          size="sm"
          loading={saving === "books"}
          onClick={() => saveSection("books", null, books)}
        >
          <Save className="h-3.5 w-3.5 mr-1.5" /> Save Book Prices
        </Button>
      </section>
    </div>
  );
}
