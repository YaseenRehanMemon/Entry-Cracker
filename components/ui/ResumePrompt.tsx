"use client";

import { RotateCcw } from "lucide-react";
import Button from "@/components/ui/Button";
import type { PersistedPracticeSession } from "@/lib/practiceSession";

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

interface ResumePromptProps {
  session: PersistedPracticeSession;
  onResume: () => void;
  onStartFresh: () => void;
}

export default function ResumePrompt({ session, onResume, onStartFresh }: ResumePromptProps) {
  return (
    <div className="dark fixed inset-0 z-50 bg-surface-primary flex items-center justify-center px-5">
      <div className="bg-surface-secondary border border-border-default rounded-xl p-8 max-w-sm w-full text-center space-y-5">
        <div className="w-12 h-12 rounded-full bg-accent-subtle flex items-center justify-center mx-auto">
          <RotateCcw className="h-6 w-6 text-accent" />
        </div>
        <div>
          <h2 className="text-h2 text-text-primary">Resume session?</h2>
          <p className="text-body text-text-secondary mt-2">
            You were on question {session.currentIndex + 1} of {session.totalQuestions}.
          </p>
          <p className="text-caption text-text-tertiary mt-1">
            Saved {formatRelativeTime(session.savedAt)}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Button onClick={onResume}>Resume</Button>
          <Button variant="ghost" onClick={onStartFresh}>
            Start Fresh
          </Button>
        </div>
      </div>
    </div>
  );
}
