"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { X, Send, BookOpen } from "lucide-react";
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

  const inputClass =
    "w-full h-9 px-3 rounded-lg border border-border-default bg-surface-secondary text-body-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 sm:items-center sm:pt-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-surface-primary border border-border-default rounded-2xl shadow-lg my-auto flex flex-col max-h-[calc(100dvh-4rem)] animate-scale-in">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-border-default">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-accent" />
            </div>
            <div>
              <h2 className="text-body font-semibold text-text-primary">Request a Book</h2>
              <p className="text-caption text-text-tertiary">
                Suggest a book for our library
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-text-tertiary hover:text-text-primary transition-colors p-1 rounded-md hover:bg-surface-hover"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-error-bg border border-error/20 text-error text-body-sm font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-error shrink-0" />
              {error}
            </div>
          )}

          {/* Book Name */}
          <div className="space-y-1.5">
            <label className="text-body-sm font-medium text-text-primary">
              Book Name <span className="text-error">*</span>
            </label>
            <input
              type="text"
              className={inputClass}
              placeholder="e.g. KIPS MDCAT Biology 2025"
              value={bookName}
              onChange={(e) => setBookName(e.target.value)}
              maxLength={100}
              autoFocus
            />
          </div>

          {/* Subject & Exam */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-body-sm font-medium text-text-primary">Subject</label>
              <select
                className={inputClass}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="">Select&hellip;</option>
                <option value="Biology">Biology</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Physics">Physics</option>
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-body-sm font-medium text-text-primary">Exam</label>
              <select
                className={inputClass}
                value={exam}
                onChange={(e) => setExam(e.target.value)}
              >
                <option value="">Select&hellip;</option>
                <option value="MDCAT">MDCAT</option>
                <option value="ECAT">ECAT</option>
                <option value="NET">NET</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-body-sm font-medium text-text-primary">
              Notes <span className="text-text-tertiary font-normal">(optional)</span>
            </label>
            <textarea
              className={cn(inputClass, "h-20 py-2 resize-none")}
              placeholder="Any additional details&hellip;"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
            />
          </div>

          {/* Submit */}
          <Button type="submit" className="w-full mt-1" loading={loading}>
            <Send className="h-4 w-4" />
            Submit Request
          </Button>
        </form>
      </div>
    </div>
  );
}
