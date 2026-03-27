"use client";

import { useState, useMemo } from "react";
import { BookOpen, Search, Book as BookIcon, Timer } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { ChapterReportModal } from "@/components/ui/modals";
import TopicCard from "./TopicCard";
import ChapterCard from "./ChapterCard";
import type { ChapterItem, ParsedChapter, TopicGroup } from "./types";

interface ChapterGridProps {
  bookId: string;
  chapters: ChapterItem[];
}

// Matches "Topic 7: Enzymes", "UNIT 1: CELL STRUCTURE - Self Assessment Test"
const TOPIC_RE = /^(topic|unit)\s+(\d+)\s*:\s*(.+)/i;
// Strips suffix like " - Self Assessment Test.Practice" or " - Past Paper MCQs"
const SUFFIX_RE = /\s*-\s*(?:Self Assessment|Past Paper|SAT).*$/i;

function sanitizeChapterLabel(value: string): string {
  return value
    .replace(/\^\{-\}/g, "-")
    .replace(/\^\{\+\}/g, "+")
    .replace(/\$/g, "")
    .replace(/[{}\\]/g, "")
    .replace(/\s*-\s*/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseChapter(ch: ChapterItem): ParsedChapter {
  const normalizedName = sanitizeChapterLabel(ch.name);
  const topicMatch = normalizedName.match(TOPIC_RE);
  if (topicMatch) {
    const rawName = topicMatch[3].trim();
    const suffixMatch = rawName.match(SUFFIX_RE);
    return {
      ...ch,
      topicNum: parseInt(topicMatch[2]),
      displayName: suffixMatch ? rawName.replace(SUFFIX_RE, "").trim() : rawName,
      suffix: suffixMatch ? suffixMatch[0].replace(/^\s*-\s*/, "").trim() : null,
    };
  }
  const suffixMatch = normalizedName.match(SUFFIX_RE);
  return {
    ...ch,
    topicNum: null,
    displayName: suffixMatch ? normalizedName.replace(SUFFIX_RE, "").trim() : normalizedName,
    suffix: suffixMatch ? suffixMatch[0].replace(/^\s*-\s*/, "").trim() : null,
  };
}

function buildTopicGroup(topicNum: number, chapters: ParsedChapter[], firstName: string): TopicGroup {
  const prefixMatch = chapters[0]?.name.match(/^(topic|unit)/i);
  const label = prefixMatch
    ? `${prefixMatch[1].charAt(0).toUpperCase()}${prefixMatch[1].slice(1).toLowerCase()} ${topicNum}`
    : `Topic ${topicNum}`;

  const totalQuestions = chapters.reduce((s, c) => s + c.questionCount, 0);
  const totalSolved = chapters.reduce((s, c) => s + c.solved, 0);
  const totalProgress = totalQuestions > 0 ? Math.round((totalSolved / totalQuestions) * 100) : 0;

  const withAcc = chapters.filter((c) => c.accuracy !== null);
  const avgAccuracy =
    withAcc.length > 0
      ? Math.round(withAcc.reduce((s, c) => s + (c.accuracy || 0), 0) / withAcc.length)
      : null;

  const canAccess = chapters.some((c) => c.canAccess);
  const hasFreeDemo = chapters.some((c) => c.isFreeDemo);

  return { topicNum, label, topicName: firstName, chapters, totalQuestions, totalSolved, totalProgress, avgAccuracy, canAccess, hasFreeDemo };
}

export default function ChapterGrid({ bookId, chapters }: ChapterGridProps) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";
  const [query, setQuery] = useState("");
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set());
  const [mode, setMode] = useState<"practice" | "test">("practice");
  const [reportChapter, setReportChapter] = useState<{ id: string; name: string } | null>(null);

  const parsed = useMemo(() => chapters.map(parseChapter), [chapters]);

  const isTopicWise = useMemo(() => {
    const withTopic = parsed.filter((p) => p.topicNum !== null).length;
    return withTopic > parsed.length * 0.5;
  }, [parsed]);

  const topicGroups = useMemo(() => {
    if (!isTopicWise) return null;
    const map = new Map<number, ParsedChapter[]>();
    const nameMap = new Map<number, string>();
    const ungrouped: ParsedChapter[] = [];

    for (const ch of parsed) {
      if (ch.topicNum !== null) {
        const existing = map.get(ch.topicNum);
        if (existing) {
          existing.push(ch);
        } else {
          map.set(ch.topicNum, [ch]);
          nameMap.set(ch.topicNum, ch.displayName);
        }
      } else {
        ungrouped.push(ch);
      }
    }

    const groups = Array.from(map.entries())
      .map(([num, chs]) => buildTopicGroup(num, chs, nameMap.get(num) || ""))
      .sort((a, b) => a.topicNum - b.topicNum);

    return { groups, ungrouped };
  }, [parsed, isTopicWise]);

  const filteredFlat = useMemo(() => {
    if (!query.trim()) return parsed;
    const q = query.toLowerCase();
    return parsed.filter((ch) => ch.displayName.toLowerCase().includes(q));
  }, [parsed, query]);

  const filteredGroups = useMemo(() => {
    if (!topicGroups) return null;
    const q = query.trim().toLowerCase();
    if (!q) return topicGroups;

    const groups = topicGroups.groups.filter(
      (g) => g.topicName.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)
    );

    const ungrouped = topicGroups.ungrouped.filter((ch) =>
      ch.displayName.toLowerCase().includes(q)
    );

    return { groups, ungrouped };
  }, [topicGroups, query]);

  const hasResults = isTopicWise
    ? filteredGroups && (filteredGroups.groups.length > 0 || filteredGroups.ungrouped.length > 0)
    : filteredFlat.length > 0;

  const toggleTopic = (num: number) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num);
      else next.add(num);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Mode Selector & Search */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex p-1 bg-surface-tertiary rounded-lg border border-border-default w-full md:w-auto">
          <button
            onClick={() => setMode("practice")}
            className={cn(
              "flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-md text-caption font-black uppercase tracking-wider transition-all duration-200 cursor-pointer",
              mode === "practice"
                ? "bg-surface-secondary text-accent shadow-sm border border-border-default"
                : "text-text-tertiary hover:text-text-secondary"
            )}
          >
            <BookIcon className="h-3.5 w-3.5" />
            Practice
          </button>
          <button
            onClick={() => setMode("test")}
            className={cn(
              "flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-md text-caption font-black uppercase tracking-wider transition-all duration-200 cursor-pointer",
              mode === "test"
                ? "bg-surface-secondary text-accent shadow-sm border border-border-default"
                : "text-text-tertiary hover:text-text-secondary"
            )}
          >
            <Timer className="h-3.5 w-3.5" />
            Test Mode
          </button>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics..."
            className="w-full h-10 pl-9 pr-4 rounded-md border border-border-default bg-surface-secondary text-body text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
        </div>
      </div>

      {hasResults ? (
        isTopicWise && filteredGroups ? (
          <div className="space-y-3">
            {filteredGroups.groups.map((group) => (
              <TopicCard
                key={group.topicNum}
                group={group}
                bookId={bookId}
                expanded={expandedTopics.has(group.topicNum)}
                onToggle={() => toggleTopic(group.topicNum)}
                mode={mode}
                isAdmin={isAdmin}
                onReport={(id, name) => setReportChapter({ id, name })}
              />
            ))}
            {filteredGroups.ungrouped.length > 0 && (
              <div className="pt-4">
                <p className="text-overline text-text-tertiary mb-3">Other</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredGroups.ungrouped.map((ch) => (
                    <ChapterCard key={ch.id} ch={ch} bookId={bookId} mode={mode} isAdmin={isAdmin} onReport={(id, name) => setReportChapter({ id, name })} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredFlat.map((ch) => (
              <ChapterCard key={ch.id} ch={ch} bookId={bookId} mode={mode} isAdmin={isAdmin} onReport={(id, name) => setReportChapter({ id, name })} />
            ))}
          </div>
        )
      ) : (
        <div className="text-center py-12">
          <BookOpen className="h-10 w-10 text-text-tertiary mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-body font-medium text-text-primary">No chapters found</p>
          <p className="text-body-sm text-text-secondary mt-1">Try a different search term</p>
        </div>
      )}

      {reportChapter && (
        <ChapterReportModal
          chapterId={reportChapter.id}
          chapterName={reportChapter.name}
          onClose={() => setReportChapter(null)}
        />
      )}
    </div>
  );
}