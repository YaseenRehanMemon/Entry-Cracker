"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Loader2, Eye, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

type StatusFilter = "PENDING" | "APPROVED" | "REJECTED" | "ALL";

interface AdminPurchase {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  bookId: string | null;
  bookName: string | null;
  bundleType: string | null;
  bundleLabel: string | null;
  amount: number;
  status: string;
  screenshotUrl: string;
  rejectionNote: string | null;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  approvedAt: string | null;
}

const DURATION_OPTIONS = [
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 },
  { label: "180 days", value: 180 },
  { label: "365 days", value: 365 },
  { label: "Lifetime", value: 0 },
];

export default function AdminPurchasesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [purchases, setPurchases] = useState<AdminPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("PENDING");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [screenshotModal, setScreenshotModal] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [durationId, setDurationId] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(365);

  useEffect(() => {
    if (session && session.user?.role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [session, router]);

  useEffect(() => {
    setLoading(true);
    const params = filter === "ALL" ? "" : `?status=${filter}`;
    fetch(`/api/admin/purchases${params}`)
      .then((r) => r.json())
      .then((d) => setPurchases(d.purchases || []))
      .catch((err) => console.error("[AdminPurchases] fetch failed:", err))
      .finally(() => setLoading(false));
  }, [filter]);

  const handleApprove = async (purchaseId: string, durationDays: number) => {
    setActionLoading(purchaseId);
    try {
      const res = await fetch("/api/admin/purchases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchaseId, action: "approve", durationDays }),
      });
      if (res.ok) {
        setPurchases((prev) => prev.filter((p) => p.id !== purchaseId));
        setDurationId(null);
      }
    } catch {}
    setActionLoading(null);
  };

  const handleReject = async (purchaseId: string) => {
    setActionLoading(purchaseId);
    try {
      const res = await fetch("/api/admin/purchases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchaseId, action: "reject", rejectionNote: rejectNote }),
      });
      if (res.ok) {
        setPurchases((prev) => prev.filter((p) => p.id !== purchaseId));
        setRejectId(null);
        setRejectNote("");
      }
    } catch {}
    setActionLoading(null);
  };

  const statusBadge = (status: string) => {
    const variant = status === "APPROVED" ? "success" : status === "REJECTED" ? "error" : "warning";
    return <Badge variant={variant} dot>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Purchases</h1>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(["PENDING", "APPROVED", "REJECTED", "ALL"] as StatusFilter[]).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              "px-3.5 py-1.5 rounded-md text-body-sm font-medium whitespace-nowrap transition-colors cursor-pointer",
              filter === s
                ? "bg-accent text-white"
                : "bg-surface-tertiary text-text-secondary hover:bg-surface-hover hover:text-text-primary"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : purchases.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-body text-text-secondary">No {filter.toLowerCase()} purchases</p>
        </div>
      ) : (
        <div className="border border-border-default rounded-md overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">User</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Item</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Amount</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Date</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Status</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Screenshot</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {purchases.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <p className="text-body-sm font-medium text-text-primary">{p.userName}</p>
                    <p className="text-caption text-text-tertiary">{p.userEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-body-sm text-text-primary">
                    {p.bookName || p.bundleLabel || "—"}
                  </td>
                  <td className="px-4 py-3 text-body-sm font-medium text-text-primary">
                    Rs. {p.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-body-sm text-text-tertiary">
                    {new Date(p.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">{statusBadge(p.status)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setScreenshotModal(p.screenshotUrl)}
                      className="inline-flex items-center gap-1 text-accent text-body-sm hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    {p.status === "PENDING" && (
                      <div className="flex items-center gap-1.5">
                        {durationId === p.id ? (
                          <div className="flex items-center gap-1.5">
                            <select
                              value={selectedDuration}
                              onChange={(e) => setSelectedDuration(Number(e.target.value))}
                              className="h-7 px-2 text-caption rounded border border-border-default bg-surface-secondary text-text-primary"
                            >
                              {DURATION_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                              ))}
                            </select>
                            <Button
                              size="sm"
                              onClick={() => handleApprove(p.id, selectedDuration)}
                              loading={actionLoading === p.id}
                              className="h-7 px-2"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => setDurationId(p.id)}
                            className="h-7 px-2"
                          >
                            Approve
                          </Button>
                        )}
                        {rejectId === p.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={rejectNote}
                              onChange={(e) => setRejectNote(e.target.value)}
                              placeholder="Reason (optional)"
                              className="h-7 px-2 text-caption w-32 rounded border border-border-default bg-surface-secondary text-text-primary placeholder:text-text-tertiary"
                            />
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleReject(p.id)}
                              loading={actionLoading === p.id}
                              className="h-7 px-2"
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setRejectId(p.id)}
                            className="h-7 px-2"
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    )}
                    {p.status === "APPROVED" && p.endDate && (
                      <p className="text-caption text-text-tertiary">
                        Expires {new Date(p.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    )}
                    {p.status === "REJECTED" && p.rejectionNote && (
                      <p className="text-caption text-error">{p.rejectionNote}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Screenshot modal */}
      {screenshotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setScreenshotModal(null)} />
          <div className="relative max-w-lg max-h-[80vh] rounded-lg overflow-hidden bg-surface-primary">
            <button
              onClick={() => setScreenshotModal(null)}
              className="absolute top-2 right-2 p-1.5 rounded-md bg-black/50 text-white hover:bg-black/70 cursor-pointer z-10"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={screenshotModal} alt="Payment screenshot" className="max-w-full max-h-[80vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
