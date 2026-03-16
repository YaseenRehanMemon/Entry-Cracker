"use client";

import BaseReportModal from "./BaseReportModal";

interface QuestionReportModalProps {
  questionId: string;
  onClose: () => void;
}

const QUESTION_ISSUE_OPTIONS = [
  { value: "Wrong Answer", label: "Wrong Answer" },
  { value: "Typo / Spelling Error", label: "Typo / Spelling Error" },
  { value: "Broken Math / LaTeX", label: "Broken Math / LaTeX" },
  { value: "Poor Explanation", label: "Poor Explanation" },
  { value: "Other", label: "Other" },
];

export default function QuestionReportModal({
  questionId,
  onClose,
}: QuestionReportModalProps) {
  return (
    <BaseReportModal
      open={true}
      onClose={onClose}
      title="Report Issue"
      endpoint="/api/questions/report"
      entityId={questionId}
      issueOptions={QUESTION_ISSUE_OPTIONS}
      defaultIssue="Wrong Answer"
    />
  );
}