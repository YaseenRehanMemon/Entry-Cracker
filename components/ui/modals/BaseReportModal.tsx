"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface IssueOption {
  value: string;
  label: string;
}

interface BaseReportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  endpoint: string;
  entityId: string;
  issueOptions: IssueOption[];
  defaultIssue: string;
  descriptionPlaceholder?: string;
  descriptionLabel?: string;
  additionalData?: Record<string, unknown>;
  successMessage?: string;
  errorMessage?: string;
}

export default function BaseReportModal({
  open,
  onClose,
  title,
  subtitle,
  endpoint,
  entityId,
  issueOptions,
  defaultIssue,
  descriptionPlaceholder = "Please provide more details...",
  descriptionLabel = "Description (Optional)",
  additionalData,
  successMessage = "Report submitted successfully",
  errorMessage = "Failed to submit report",
}: BaseReportModalProps) {
  const [issueType, setIssueType] = useState(defaultIssue);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...additionalData,
          [endpoint.includes("chapter") ? "chapterId" : "questionId"]: entityId,
          issueType,
          description,
        }),
      });

      if (res.ok) {
        toast(successMessage, "success");
        onClose();
      } else {
        toast(errorMessage, "error");
      }
    } catch {
      toast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-4 pt-8 sm:items-center sm:pt-4 overflow-y-auto">
      <div className="bg-surface-secondary border border-border-default rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in my-auto flex flex-col max-h-[calc(100dvh-4rem)]">
        <div className="shrink-0 px-6 py-4 border-b border-border-default flex items-center justify-between">
          <div className="flex items-center gap-2 text-text-primary">
            <AlertTriangle className="h-5 w-5 text-warning" />
            <h3 className="font-bold">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {subtitle && (
            <p className="text-body-sm text-text-secondary">{subtitle}</p>
          )}

          <div>
            <label className="block text-caption font-bold text-text-tertiary uppercase mb-1.5">
              Issue Type
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full bg-surface-tertiary border border-border-default rounded-lg px-3 py-2 text-body-sm text-text-primary focus:outline-none focus:border-accent"
            >
              {issueOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-caption font-bold text-text-tertiary uppercase mb-1.5">
              {descriptionLabel}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={descriptionPlaceholder}
              rows={4}
              className="w-full bg-surface-tertiary border border-border-default rounded-lg px-3 py-2 text-body-sm text-text-primary focus:outline-none focus:border-accent resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" type="button" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={loading}>
              Submit Report
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}