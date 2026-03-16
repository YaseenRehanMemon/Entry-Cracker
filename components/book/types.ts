import type { LucideIcon } from "lucide-react";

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

export interface ParsedChapter extends ChapterItem {
  topicNum: number | null;
  displayName: string;
  suffix: string | null;
}

export interface TopicGroup {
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

export interface NavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}