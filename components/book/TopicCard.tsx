"use client";

import Link from "next/link";
import Badge from "@/components/ui/Badge";
import { Lock, ArrowRight, AlertTriangle, Book as BookIcon, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ParsedChapter, TopicGroup } from "./types";

interface TopicCardProps {
  group: TopicGroup;
  bookId: string;
  expanded: boolean;
  onToggle: () => void;
  mode: "practice" | "test";
  isAdmin?: boolean;
  onReport?: (id: string, name: string) => void;
}

export default function TopicCard({
  group,
  bookId,
  expanded,
  onToggle,
  mode,
  isAdmin,
  onReport,
}: TopicCardProps) {
  const hasSingleChapter = group.chapters.length === 1;
  const singleChapter = hasSingleChapter ? group.chapters[0] : null;

  if (singleChapter) {
    const targetUrl = `/books/${bookId}/chapters/${singleChapter.id}/${mode}`;
    return (
      <div className="group relative">
        <Link
          href={singleChapter.canAccess ? targetUrl : "#"}
          className={cn(
            "block bg-surface-secondary border border-border-default rounded-lg p-4 border-l-[4px] border-l-accent shadow-sm transition-all duration-150 hover:border-accent/40",
            !singleChapter.canAccess && "opacity-60 cursor-not-allowed"
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0 w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center text-body font-bold">
                {group.topicNum}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-body font-semibold text-text-primary truncate">
                    {group.topicName}
                  </h3>
                  {singleChapter.isFreeDemo && <Badge variant="accent">FREE</Badge>}
                  {!singleChapter.canAccess && <Lock className="h-3.5 w-3.5 text-text-tertiary shrink-0" />}
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-caption text-text-tertiary">
                    {group.totalQuestions} MCQs
                  </span>
                  {group.avgAccuracy !== null && (
                    <span className="text-caption font-bold text-accent">
                      {group.avgAccuracy}% accuracy
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-widest bg-accent/5 px-3 py-1.5 rounded-full border border-accent/10">
              {mode === "practice" ? <BookIcon className="h-3 w-3" /> : <Timer className="h-3 w-3" />}
              {mode}
            </div>
          </div>
        </Link>
        {isAdmin && onReport && (
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onReport(singleChapter.id, singleChapter.name); }}
            className="absolute -top-2 -right-2 p-1.5 bg-error text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            title="Admin: Report Chapter"
          >
            <AlertTriangle className="h-3 w-3" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-surface-secondary border border-border-default rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center gap-3 text-left cursor-pointer hover:bg-surface-hover/50 transition-colors"
      >
        <span className="shrink-0 w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center text-body font-bold">
          {group.topicNum}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-body font-semibold text-text-primary truncate">{group.topicName}</h3>
            {group.hasFreeDemo && <Badge variant="accent">FREE</Badge>}
          </div>
          <div className="flex items-center gap-3 mt-1 text-caption text-text-tertiary">
            <span>{group.totalQuestions} MCQs</span>
            <span>{group.chapters.length} sections</span>
          </div>
        </div>
        <ArrowRight className={cn("h-4 w-4 text-text-tertiary transition-transform", expanded && "rotate-90")} />
      </button>
      {expanded && (
        <div className="border-t border-border-default">
          {group.chapters.map((ch) => (
            <SubChapterRow key={ch.id} ch={ch} bookId={bookId} mode={mode} isAdmin={isAdmin} onReport={onReport} />
          ))}
        </div>
      )}
    </div>
  );
}

interface SubChapterRowProps {
  ch: ParsedChapter;
  bookId: string;
  mode: "practice" | "test";
  isAdmin?: boolean;
  onReport?: (id: string, name: string) => void;
}

export function SubChapterRow({ ch, bookId, mode, isAdmin, onReport }: SubChapterRowProps) {
  const label = ch.suffix || "MCQs";
  const targetUrl = `/books/${bookId}/chapters/${ch.id}/${mode}`;

  return (
    <div className="group relative">
      <Link
        href={ch.canAccess ? targetUrl : "#"}
        className={cn(
          "flex items-center justify-between px-4 py-3.5 border-b border-border-default last:border-b-0 hover:bg-surface-hover/50 transition-colors",
          !ch.canAccess && "opacity-60 cursor-not-allowed"
        )}
      >
        <div className="flex items-center gap-3">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          <span className="text-body-sm font-bold text-text-primary">{label}</span>
          <span className="text-[10px] text-text-tertiary uppercase font-bold">{ch.questionCount} MCQs</span>
        </div>
        <div className="flex items-center gap-2">
          {!ch.canAccess && <Lock className="h-3 w-3 text-text-tertiary" />}
          <ArrowRight className="h-3.5 w-3.5 text-text-tertiary" />
        </div>
      </Link>
      {isAdmin && onReport && (
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onReport(ch.id, ch.name); }}
          className="absolute right-10 top-1/2 -translate-y-1/2 p-1 bg-error text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
          title="Admin: Report Section"
        >
          <AlertTriangle className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}