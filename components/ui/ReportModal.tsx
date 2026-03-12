"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { AlertTriangle, X, Loader2 } from "lucide-react";

interface ReportModalProps {
  questionId: string;
  onClose: () => void;
}

export default function ReportModal({ questionId, onClose }: ReportModalProps) {
  const [issueType, setIssueType] = useState("Wrong Answer");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/questions/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId,
          issueType,
          description,
        }),
      });

      if (res.ok) {
        toast("Report submitted successfully", "success");
        onClose();
      } else {
        toast("Failed to submit report", "error");
      }
    } catch {
      toast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
      <div className="bg-surface-secondary border border-border-default rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in">
        <div className="px-6 py-4 border-b border-border-default flex items-center justify-between">
          <div className="flex items-center gap-2 text-text-primary">
            <AlertTriangle className="h-5 w-5 text-warning" />
            <h3 className="font-bold">Report Issue</h3>
          </div>
          <button onClick={onClose} className="text-text-tertiary hover:text-text-primary transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-caption font-bold text-text-tertiary uppercase mb-1.5">
              Issue Type
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full bg-surface-tertiary border border-border-default rounded-lg px-3 py-2 text-body-sm text-text-primary focus:outline-none focus:border-accent"
            >
              <option>Wrong Answer</option>
              <option>Typo / Spelling Error</option>
              <option>Broken Math / LaTeX</option>
              <option>Poor Explanation</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block text-caption font-bold text-text-tertiary uppercase mb-1.5">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please provide more details..."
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
