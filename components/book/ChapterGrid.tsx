"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { Lock, ArrowRight, Search, BookOpen, ChevronDown, Play } from "lucide-react";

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

  // Average accuracy across chapters that have accuracy data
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
  const [query, setQuery] = useState("");
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set());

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

  // Filter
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
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search topics..."
          className="w-full h-10 pl-9 pr-4 rounded-md border border-border-default bg-surface-secondary text-body text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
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
              />
            ))}
            {filteredGroups.ungrouped.length > 0 && (
              <div className="pt-4">
                <p className="text-overline text-text-tertiary mb-3">Other</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredGroups.ungrouped.map((ch) => (
                    <ChapterCard key={ch.id} ch={ch} bookId={bookId} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredFlat.map((ch) => (
              <ChapterCard key={ch.id} ch={ch} bookId={bookId} />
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
    </div>
  );
}

// ── TOPIC CARD (for topic-wise books) ──

function TopicCard({
  group,
  bookId,
  expanded,
  onToggle,
}: {
  group: TopicGroup;
  bookId: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasSingleChapter = group.chapters.length === 1;
  const singleChapter = hasSingleChapter ? group.chapters[0] : null;

  // If only one chapter in this topic, link directly
  if (singleChapter) {
    const inner = (
      <div
        className={`bg-surface-secondary border border-border-default rounded-lg p-4 transition-all duration-150 ${
          singleChapter.canAccess
            ? "hover:border-border-strong hover:shadow-sm"
            : "opacity-50"
        }`}
      >
        <div className="flex items-center gap-3">
          {/* Topic number badge */}
          <span className="shrink-0 w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center text-body font-bold">
            {group.topicNum}
          </span>
          {/* Info */}
          <div className="flex-1 min-w-0">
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
                <span
                  className={`text-caption font-medium ${
                    group.avgAccuracy >= 70 ? "text-success" : group.avgAccuracy >= 50 ? "text-warning" : "text-error"
                  }`}
                >
                  {group.avgAccuracy}% accuracy
                </span>
              )}
            </div>
          </div>
          {singleChapter.canAccess && (
            <ArrowRight className="h-4 w-4 text-text-tertiary shrink-0" />
          )}
        </div>

        {/* Progress bar */}
        {singleChapter.canAccess && group.totalSolved > 0 && (
          <div className="mt-3 pt-3 border-t border-border-default">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-caption text-text-secondary">{group.totalProgress}% done</span>
              <span className="text-caption text-text-secondary">{group.totalSolved}/{group.totalQuestions}</span>
            </div>
            <ProgressBar value={group.totalProgress} />
          </div>
        )}
      </div>
    );

    return singleChapter.canAccess ? (
      <Link href={`/books/${bookId}/chapters/${singleChapter.id}`} className="block">
        {inner}
      </Link>
    ) : (
      <div>{inner}</div>
    );
  }

  // Multiple chapters in topic — collapsible card
  return (
    <div className="bg-surface-secondary border border-border-default rounded-lg overflow-hidden transition-all duration-150">
      {/* Clickable header */}
      <button
        onClick={onToggle}
        className="w-full p-4 flex items-center gap-3 text-left cursor-pointer hover:bg-surface-hover/50 transition-colors duration-150"
      >
        {/* Topic number badge */}
        <span className="shrink-0 w-10 h-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center text-body font-bold">
          {group.topicNum}
        </span>
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-body font-semibold text-text-primary truncate">
              {group.topicName}
            </h3>
            {group.hasFreeDemo && <Badge variant="accent">FREE</Badge>}
            {!group.canAccess && <Lock className="h-3.5 w-3.5 text-text-tertiary shrink-0" />}
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-caption text-text-tertiary">
              {group.totalQuestions} MCQs
            </span>
            <span className="text-caption text-text-tertiary">
              {group.chapters.length} sections
            </span>
            {group.avgAccuracy !== null && (
              <span
                className={`text-caption font-medium ${
                  group.avgAccuracy >= 70 ? "text-success" : group.avgAccuracy >= 50 ? "text-warning" : "text-error"
                }`}
              >
                {group.avgAccuracy}% accuracy
              </span>
            )}
          </div>
        </div>
        {/* Chevron */}
        <ChevronDown
          className={`h-4 w-4 text-text-tertiary shrink-0 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Combined progress bar (always visible) */}
      {group.canAccess && group.totalSolved > 0 && (
        <div className="px-4 pb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-caption text-text-secondary">{group.totalProgress}% done</span>
            <span className="text-caption text-text-secondary">{group.totalSolved}/{group.totalQuestions}</span>
          </div>
          <ProgressBar value={group.totalProgress} />
        </div>
      )}

      {/* Expanded sub-chapters */}
      {expanded && (
        <div className="border-t border-border-default">
          {group.chapters.map((ch) => (
            <SubChapterRow key={ch.id} ch={ch} bookId={bookId} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── SUB-CHAPTER ROW (inside expanded topic) ──

function SubChapterRow({ ch, bookId }: { ch: ParsedChapter; bookId: string }) {
  const label = ch.suffix || "MCQs";

  const inner = (
    <div
      className={`flex items-center gap-3 px-4 py-3 border-b border-border-default last:border-b-0 transition-colors duration-150 ${
        ch.canAccess ? "hover:bg-surface-hover/50 cursor-pointer" : "opacity-50"
      }`}
    >
      {/* Left indicator */}
      <span className="w-1.5 h-1.5 rounded-full bg-accent/50 shrink-0" />
      {/* Info */}
      <div className="flex-1 min-w-0">
        <span className="text-body-sm font-medium text-text-primary">{label}</span>
        <span className="text-caption text-text-tertiary ml-2">{ch.questionCount} MCQs</span>
      </div>
      {/* Progress */}
      {ch.resumeSession && ch.canAccess && (
        <span className="text-caption font-medium text-accent shrink-0">
          Q {ch.resumeSession.currentIndex + 1}/{ch.resumeSession.totalQuestions}
        </span>
      )}
      {ch.canAccess && ch.solved > 0 && !ch.resumeSession && (
        <span className="text-caption text-text-secondary shrink-0">{ch.progress}%</span>
      )}
      {ch.isFreeDemo && <Badge variant="accent">FREE</Badge>}
      {!ch.canAccess && <Lock className="h-3.5 w-3.5 text-text-tertiary shrink-0" />}
      {ch.canAccess && <ArrowRight className="h-3.5 w-3.5 text-text-tertiary shrink-0" />}
    </div>
  );

  return ch.canAccess ? (
    <Link href={`/books/${bookId}/chapters/${ch.id}`}>{inner}</Link>
  ) : (
    <div>{inner}</div>
  );
}

// ── CHAPTER CARD (for flat/chapter-wise books) ──

function ChapterCard({ ch, bookId }: { ch: ParsedChapter; bookId: string }) {
  const card = (
    <div
      className={`relative flex flex-col h-full bg-surface-secondary border border-border-default rounded-lg p-4 transition-all duration-150 ${
        ch.canAccess
          ? "hover:border-border-strong hover:shadow-sm cursor-pointer"
          : "opacity-50"
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-caption text-text-tertiary font-medium">Ch {ch.index}</span>
        {ch.suffix && <Badge variant="neutral">{ch.suffix}</Badge>}
        {ch.isFreeDemo && <Badge variant="accent">FREE</Badge>}
        {!ch.canAccess && <Lock className="h-3.5 w-3.5 text-text-tertiary ml-auto" />}
        {ch.canAccess && <ArrowRight className="h-3.5 w-3.5 text-text-tertiary ml-auto" />}
      </div>

      <h3 className="text-body font-semibold text-text-primary leading-snug line-clamp-2">
        {ch.displayName}
      </h3>

      <p className="text-caption text-text-tertiary mt-1.5">{ch.questionCount} MCQs</p>

      {ch.resumeSession && ch.canAccess && (
        <div className="flex items-center gap-1.5 mt-2">
          <Play className="h-3 w-3 text-accent fill-accent" />
          <span className="text-caption font-medium text-accent">
            Q {ch.resumeSession.currentIndex + 1}/{ch.resumeSession.totalQuestions}
          </span>
        </div>
      )}

      <div className="flex-1" />

      {ch.canAccess && ch.solved > 0 && (
        <div className="mt-3 pt-3 border-t border-border-default">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-caption text-text-secondary">{ch.progress}% done</span>
            {ch.accuracy !== null && (
              <span
                className={`text-caption font-medium ${
                  ch.accuracy >= 70 ? "text-success" : ch.accuracy >= 50 ? "text-warning" : "text-error"
                }`}
              >
                {ch.accuracy}% acc
              </span>
            )}
          </div>
          <ProgressBar value={ch.progress} />
        </div>
      )}
    </div>
  );

  return ch.canAccess ? (
    <Link href={`/books/${bookId}/chapters/${ch.id}`} className="block">
      {card}
    </Link>
  ) : (
    <div>{card}</div>
  );
}
