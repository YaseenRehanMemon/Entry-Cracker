"use client";

import Link from "next/link";
import Badge from "@/components/ui/Badge";
import { Lock, AlertTriangle, Book as BookIcon, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ParsedChapter } from "./types";

interface ChapterCardProps {
  ch: ParsedChapter;
  bookId: string;
  mode: "practice" | "test";
  isAdmin?: boolean;
  onReport?: (id: string, name: string) => void;
}

export default function ChapterCard({ ch, bookId, mode, isAdmin, onReport }: ChapterCardProps) {
  const targetUrl = `/books/${bookId}/chapters/${ch.id}/${mode}`;

  return (
    <div className="group relative h-full">
      <Link
        href={ch.canAccess ? targetUrl : "#"}
        className={cn(
          "relative flex flex-col h-full bg-surface-secondary border border-border-default rounded-lg p-4 border-l-[4px] border-l-accent shadow-sm transition-all hover:border-accent/40",
          !ch.canAccess && "opacity-60 cursor-not-allowed"
        )}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black text-text-tertiary uppercase">Ch {ch.index}</span>
          {!ch.canAccess && <Lock className="h-3.5 w-3.5 text-text-tertiary" />}
        </div>
        <h3 className="text-body font-bold text-text-primary leading-tight mb-2">{ch.displayName}</h3>
        <div className="flex items-center gap-3 text-caption text-text-tertiary">
          <span>{ch.questionCount} MCQs</span>
          {ch.accuracy !== null && <span className="font-bold text-accent">{ch.accuracy}% accuracy</span>}
        </div>
        <div className="mt-4 flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-widest bg-accent/5 px-2 py-1 rounded border border-accent/10 self-start">
          {mode === "practice" ? <BookIcon className="h-3 w-3" /> : <Timer className="h-3 w-3" />}
          {mode}
        </div>
      </Link>
      {isAdmin && onReport && (
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onReport(ch.id, ch.name); }}
          className="absolute -top-2 -right-2 p-1.5 bg-error text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          title="Admin: Report Chapter"
        >
          <AlertTriangle className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}