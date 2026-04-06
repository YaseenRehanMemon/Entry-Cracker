"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface PromoRecord {
  id: string;
  code: string;
  label: string;
  message: string;
  discountPercent: number;
  enabled: boolean;
}

interface PromoFormState {
  code: string;
  label: string;
  message: string;
  discountPercent: number;
  enabled: boolean;
}

const EMPTY_FORM: PromoFormState = {
  code: "",
  label: "",
  message: "",
  discountPercent: 25,
  enabled: true,
};

export default function PromoManager() {
  const { toast } = useToast();
  const [promos, setPromos] = useState<PromoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PromoFormState>(EMPTY_FORM);

  const loadPromos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/promos", { cache: "no-store" });
      const data = await res.json();
      setPromos(data.promos || []);
    } catch (err) {
      console.error("[PromoManager] load failed:", err);
      toast("Failed to load promo codes", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadPromos();
  }, [loadPromos]);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async () => {
    if (!form.code.trim() || !form.label.trim() || !form.message.trim()) {
      toast("Code, label, and message are required", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/promos", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          code: form.code.trim().toUpperCase(),
          label: form.label.trim(),
          message: form.message.trim(),
          discountPercent: Math.max(1, Math.min(100, Math.round(form.discountPercent))),
          enabled: form.enabled,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save promo");
      }

      toast(editingId ? "Promo updated" : "Promo created", "success");
      resetForm();
      await loadPromos();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save promo", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (promo: PromoRecord) => {
    setEditingId(promo.id);
    setForm({
      code: promo.code,
      label: promo.label,
      message: promo.message,
      discountPercent: promo.discountPercent,
      enabled: promo.enabled,
    });
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/promos?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete promo");
      }

      setPromos((prev) => prev.filter((promo) => promo.id !== id));
      if (editingId === id) resetForm();
      toast("Promo deleted", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to delete promo", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const inputClass =
    "w-full h-9 px-3 rounded-md border border-border-default bg-surface-secondary text-body-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent";
  const labelClass = "block text-body-sm font-medium text-text-primary mb-1";

  return (
    <section className="border border-border-default rounded-lg p-5 space-y-4">
      <div>
        <h2 className="text-h3 text-text-primary">Promo Codes</h2>
        <p className="text-body-sm text-text-secondary">
          Create multiple promo codes. Only one code stays active per user device at a time.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Promo Code</label>
          <input
            className={inputClass}
            value={form.code}
            onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
            placeholder="NUSTNEWBIES"
          />
        </div>
        <div>
          <label className={labelClass}>Promo Label</label>
          <input
            className={inputClass}
            value={form.label}
            onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
            placeholder="NUST Newbies"
          />
        </div>
        <div>
          <label className={labelClass}>Discount Percent</label>
          <input
            type="number"
            className={inputClass}
            value={form.discountPercent}
            min={1}
            max={100}
            onChange={(e) => setForm((prev) => ({ ...prev, discountPercent: Number(e.target.value) }))}
          />
        </div>
        <div className="flex items-end">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={form.enabled}
              onChange={(e) => setForm((prev) => ({ ...prev, enabled: e.target.checked }))}
            />
            <div className="w-11 h-6 bg-surface-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
            <span className="ml-3 text-body-sm font-medium text-text-primary">
              Enabled
            </span>
          </label>
        </div>
      </div>

      <div>
        <label className={labelClass}>Promo Message</label>
        <textarea
          className="w-full min-h-24 px-3 py-2 rounded-md border border-border-default bg-surface-secondary text-body-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="You unlocked 25% off all bundles."
        />
      </div>

      <div className="flex items-center gap-2">
        <Button size="sm" loading={saving} onClick={handleSubmit}>
          {editingId ? <Save className="h-3.5 w-3.5 mr-1.5" /> : <Plus className="h-3.5 w-3.5 mr-1.5" />}
          {editingId ? "Update Promo" : "Add Promo"}
        </Button>
        {editingId && (
          <Button size="sm" variant="secondary" onClick={resetForm}>
            <X className="h-3.5 w-3.5 mr-1.5" />
            Cancel Edit
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
        </div>
      ) : promos.length === 0 ? (
        <div className="rounded-md border border-dashed border-border-default px-4 py-6 text-body-sm text-text-secondary">
          No promo codes created yet.
        </div>
      ) : (
        <div className="border border-border-default rounded-md overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Code</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Label</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Discount</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Status</th>
                <th className="text-left px-4 py-2.5 text-caption text-text-tertiary font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {promos.map((promo) => (
                <tr key={promo.id}>
                  <td className="px-4 py-3 text-body-sm font-semibold text-text-primary">{promo.code}</td>
                  <td className="px-4 py-3">
                    <p className="text-body-sm font-medium text-text-primary">{promo.label}</p>
                    <p className="text-caption text-text-tertiary">{promo.message}</p>
                  </td>
                  <td className="px-4 py-3 text-body-sm text-text-primary">{promo.discountPercent}%</td>
                  <td className="px-4 py-3">
                    <span className={promo.enabled ? "text-success text-body-sm font-medium" : "text-text-tertiary text-body-sm font-medium"}>
                      {promo.enabled ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="secondary" onClick={() => handleEdit(promo)}>
                        <Pencil className="h-3.5 w-3.5 mr-1.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        loading={deletingId === promo.id}
                        onClick={() => handleDelete(promo.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="rounded-md bg-surface-tertiary px-4 py-3 text-body-sm text-text-secondary">
        <div className="flex items-center gap-2 text-text-primary font-medium">
          <CheckCircle2 className="h-4 w-4 text-accent" />
          Current behavior
        </div>
        <p className="mt-2">
          Users can apply a code directly on pricing. A new valid code replaces the old one. Re-entering the same code keeps it active.
        </p>
      </div>
    </section>
  );
}
