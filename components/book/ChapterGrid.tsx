"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { Lock, ArrowRight, Search, BookOpen } from "lucide-react";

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
}

interface ChapterGridProps {
  bookId: string;
  chapters: ChapterItem[];
}

// Matches "Topic 7: Enzymes", "UNIT 1: CELL STRUCTURE - Self Assessment Test", "Unit 12: Reading Comprehension"
const TOPIC_RE = /^(topic|unit)\s+(\d+)\s*:\s*(.+)/i;
// Strips suffix like " - Self Assessment Test.Practice" or " - Past Paper MCQs"
const SUFFIX_RE = /\s*-\s*(?:Self Assessment|Past Paper|SAT).*$/i;

interface ParsedChapter extends ChapterItem {
  /** The topic/unit number if detected, else null */
  topicNum: number | null;
  /** Clean display name */
  displayName: string;
  /** Label like "Self Assessment Test" stripped from name */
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
  // Chapter-wise: just strip suffix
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
  label: string; // "Topic 7" or "Unit 7"
  topicName: string; // The display name from the first entry
  chapters: ParsedChapter[];
}

export default function ChapterGrid({ bookId, chapters }: ChapterGridProps) {
  const [query, setQuery] = useState("");

  const parsed = useMemo(() => chapters.map(parseChapter), [chapters]);

  // Detect if this book is topic-wise (majority of chapters have topic/unit prefix)
  const isTopicWise = useMemo(() => {
    const withTopic = parsed.filter((p) => p.topicNum !== null).length;
    return withTopic > parsed.length * 0.5;
  }, [parsed]);

  // Build topic groups for topic-wise books
  const topicGroups = useMemo(() => {
    if (!isTopicWise) return null;
    const map = new Map<number, TopicGroup>();
    const ungrouped: ParsedChapter[] = [];

    for (const ch of parsed) {
      if (ch.topicNum !== null) {
        const existing = map.get(ch.topicNum);
        if (existing) {
          existing.chapters.push(ch);
        } else {
          // Detect prefix label from original name
          const prefixMatch = ch.name.match(/^(topic|unit)/i);
          const label = prefixMatch
            ? `${prefixMatch[1].charAt(0).toUpperCase()}${prefixMatch[1].slice(1).toLowerCase()} ${ch.topicNum}`
            : `Topic ${ch.topicNum}`;
          map.set(ch.topicNum, {
            topicNum: ch.topicNum,
            label,
            topicName: ch.displayName,
            chapters: [ch],
          });
        }
      } else {
        ungrouped.push(ch);
      }
    }

    const groups = Array.from(map.values()).sort((a, b) => a.topicNum - b.topicNum);
    return { groups, ungrouped };
  }, [parsed, isTopicWise]);

  // Filter
  const filterChapters = (list: ParsedChapter[]) => {
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter((ch) => ch.displayName.toLowerCase().includes(q));
  };

  const filteredFlat = useMemo(() => filterChapters(parsed), [parsed, query]);

  const filteredGroups = useMemo(() => {
    if (!topicGroups) return null;
    const q = query.trim().toLowerCase();
    if (!q) return topicGroups;

    const groups = topicGroups.groups
      .map((g) => ({
        ...g,
        chapters: g.chapters.filter(
          (ch) => ch.displayName.toLowerCase().includes(q) || g.topicName.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.chapters.length > 0);

    const ungrouped = topicGroups.ungrouped.filter((ch) =>
      ch.displayName.toLowerCase().includes(q)
    );

    return { groups, ungrouped };
  }, [topicGroups, query]);

  const hasResults = isTopicWise
    ? filteredGroups && (filteredGroups.groups.length > 0 || filteredGroups.ungrouped.length > 0)
    : filteredFlat.length > 0;

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chapters..."
          className="w-full h-10 pl-9 pr-4 rounded-md border border-border-default bg-surface-secondary text-body text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {hasResults ? (
        isTopicWise && filteredGroups ? (
          <div className="space-y-6">
            {filteredGroups.groups.map((group) => (
              <div key={group.topicNum}>
                {/* Topic heading */}
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-overline text-accent">{group.label}</span>
                  <span className="text-body-sm font-medium text-text-primary">{group.topicName}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.chapters.map((ch) => (
                    <ChapterCard key={ch.id} ch={ch} bookId={bookId} />
                  ))}
                </div>
              </div>
            ))}
            {filteredGroups.ungrouped.length > 0 && (
              <div>
                <div className="mb-3">
                  <span className="text-overline text-text-tertiary">Other</span>
                </div>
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

function ChapterCard({ ch, bookId }: { ch: ParsedChapter; bookId: string }) {
  const card = (
    <div
      className={`relative flex flex-col h-full bg-surface-secondary border border-border-default rounded-lg p-4 transition-all duration-150 ${
        ch.canAccess
          ? "hover:border-border-strong hover:shadow-sm cursor-pointer"
          : "opacity-50"
      }`}
    >
      {/* Top row */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-caption text-text-tertiary font-medium">Ch {ch.index}</span>
        {ch.suffix && <Badge variant="neutral">{ch.suffix}</Badge>}
        {ch.isFreeDemo && <Badge variant="accent">FREE</Badge>}
        {!ch.canAccess && <Lock className="h-3.5 w-3.5 text-text-tertiary ml-auto" />}
        {ch.canAccess && <ArrowRight className="h-3.5 w-3.5 text-text-tertiary ml-auto" />}
      </div>

      {/* Chapter name */}
      <h3 className="text-body font-semibold text-text-primary leading-snug line-clamp-2">
        {ch.displayName}
      </h3>

      {/* MCQ count */}
      <p className="text-caption text-text-tertiary mt-1.5">{ch.questionCount} MCQs</p>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Progress section */}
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
