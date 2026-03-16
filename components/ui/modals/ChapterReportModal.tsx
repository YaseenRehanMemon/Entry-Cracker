"use client";

import BaseReportModal from "./BaseReportModal";

interface ChapterReportModalProps {
  chapterId: string;
  chapterName: string;
  onClose: () => void;
}

const CHAPTER_ISSUE_OPTIONS = [
  { value: "Latex Audit", label: "Latex Audit" },
  { value: "Bulk Answer Fix", label: "Bulk Answer Fix" },
  { value: "General Quality Pass", label: "General Quality Pass" },
  { value: "Missing Content", label: "Missing Content" },
  { value: "Other", label: "Other" },
];

export default function ChapterReportModal({
  chapterId,
  chapterName,
  onClose,
}: ChapterReportModalProps) {
  return (
    <BaseReportModal
      open={true}
      onClose={onClose}
      title={`Report Chapter: ${chapterName}`}
      endpoint="/api/chapters/report"
      entityId={chapterId}
      issueOptions={CHAPTER_ISSUE_OPTIONS}
      defaultIssue="Latex Audit"
      descriptionPlaceholder="Tell AI what to fix in all MCQs of this chapter..."
      descriptionLabel="Admin Instructions for AI"
      successMessage="Chapter report submitted successfully"
    />
  );
}