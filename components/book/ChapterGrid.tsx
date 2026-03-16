"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { Lock, ArrowRight, Search, BookOpen, ChevronDown, Play, Book as BookIcon, Timer, CheckCircle2, AlertTriangle } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import ChapterReportModal from "@/components/ui/ChapterReportModal";

export interface ResumeSessionInfo {
  chapterId: string;
  currentIndex: number;
  totalQuestions: number;
}

export interface ChapterItem {
  id: string;
  name: string;
  index: number;
  questionCount: number;
  isFreeDemo: boolean;
  canAccess: boolean;
  solved: number;
  progress: number;
  accuracy: number | null;
  resumeSession?: ResumeSessionInfo | null;
}

interface ChapterGridProps {
  bookId: string;
  chapters: ChapterItem[];
}

// Matches "Topic 7: Enzymes", "UNIT 1: CELL STRUCTURE - Self Assessment Test"
const TOPIC_RE = /^(topic|unit)\s+(\d+)\s*:\s*(.+)/i;
// Strips suffix like " - Self Assessment Test.Practice" or " - Past Paper MCQs"
const SUFFIX_RE = /\s*-\s*(?:Self Assessment|Past Paper|SAT).*$/i;

interface ParsedChapter extends ChapterItem {
  topicNum: number | null;
  displayName: string;
  suffix: string | null;
}

function parseChapter(ch: ChapterItem): ParsedChapter {
  const topicMatch = ch.name.match(TOPIC_RE);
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
  const suffixMatch = ch.name.match(SUFFIX_RE);
  return {
    ...ch,
    topicNum: null,
    displayName: suffixMatch ? ch.name.replace(SUFFIX_RE, "").trim() : ch.name,
    suffix: suffixMatch ? suffixMatch[0].replace(/^\s*-\s*/, "").trim() : null,
  };
}

interface TopicGroup {
  topicNum: number;
  label: string;
  topicName: string;
  chapters: ParsedChapter[];
  totalQuestions: number;
  totalSolved: number;
  totalProgress: number;
  avgAccuracy: number | null;
  canAccess: boolean;
  hasFreeDemo: boolean;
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

// ── TOPIC CARD ──

function TopicCard({
  group,
  bookId,
  expanded,
  onToggle,
  mode,
  isAdmin,
  onReport,
}: {
  group: TopicGroup;
  bookId: string;
  expanded: boolean;
  onToggle: () => void;
  mode: "practice" | "test";
  isAdmin?: boolean;
  onReport?: (id: string, name: string) => void;
}) {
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
        <ChevronDown className={cn("h-4 w-4 text-text-tertiary transition-transform", expanded && "rotate-180")} />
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

function SubChapterRow({ ch, bookId, mode, isAdmin, onReport }: { ch: ParsedChapter; bookId: string; mode: "practice" | "test"; isAdmin?: boolean; onReport?: (id: string, name: string) => void; }) {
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

function ChapterCard({ ch, bookId, mode, isAdmin, onReport }: { ch: ParsedChapter; bookId: string; mode: "practice" | "test"; isAdmin?: boolean; onReport?: (id: string, name: string) => void; }) {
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
