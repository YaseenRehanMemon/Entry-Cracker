"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { X, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BookRequestModal({ open, onClose, onSuccess }: BookRequestModalProps) {
  const [bookName, setBookName] = useState("");
  const [subject, setSubject] = useState("");
  const [exam, setExam] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookName.trim()) {
      setError("Please enter a book name");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/book-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookName: bookName.trim(),
          subject: subject.trim() || undefined,
          exam: exam.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request");
      }

      setBookName("");
      setSubject("");
      setExam("");
      setNotes("");
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full h-9 px-3 rounded-md border border-border-default bg-surface-secondary text-body-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 sm:items-center sm:pt-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative w-full max-w-md bg-surface-primary border border-border-default rounded-lg shadow-lg my-auto flex flex-col max-h-[calc(100dvh-4rem)]">
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-border-default">
          <h2 className="text-h3 text-text-primary">Request a Book</h2>
          <button onClick={onClose} className="text-text-tertiary hover:text-text-primary transition-colors cursor-pointer p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="px-3 py-2 rounded-md bg-error-bg text-error text-body-sm font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-body-sm font-medium text-text-primary mb-1">
              Book Name *
            </label>
            <input
              type="text"
              className={inputClass}
              placeholder="e.g., KIPS MDCAT Biology"
              value={bookName}
              onChange={(e) => setBookName(e.target.value)}
              maxLength={100}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1">
                Subject
              </label>
              <select
                className={inputClass}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="">Select...</option>
                <option value="Biology">Biology</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Physics">Physics</option>
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
              </select>
            </div>
            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1">
                Exam
              </label>
              <select
                className={inputClass}
                value={exam}
                onChange={(e) => setExam(e.target.value)}
              >
                <option value="">Select...</option>
                <option value="MDCAT">MDCAT</option>
                <option value="ECAT">ECAT</option>
                <option value="NET">NET</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-body-sm font-medium text-text-primary mb-1">
              Notes (optional)
            </label>
            <textarea
              className={cn(inputClass, "h-20 py-2 resize-none")}
              placeholder="Any additional details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
            />
          </div>

          <Button type="submit" className="w-full" loading={loading}>
            <Send className="h-4 w-4" />
            Submit Request
          </Button>
        </form>
      </div>
    </div>
  );
}
