import Badge from "@/components/ui/Badge";
import MathText from "@/components/ui/MathTextDynamic";

interface QuestionReviewCardProps {
  index: number;
  questionText: string;
  options: { key: string; text: string; isCorrect: boolean }[];
  selectedOption: string | null | undefined;
  explanation: string | null | undefined;
}

export default function QuestionReviewCard({
  index,
  questionText,
  options,
  selectedOption,
  explanation,
}: QuestionReviewCardProps) {
  const correctOpt = options.find((o) => o.isCorrect);
  const isCorrect = correctOpt?.key === selectedOption;
  const isUnattempted = !selectedOption;

  let status: "correct" | "incorrect" | "unattempted";
  if (isUnattempted) {
    status = "unattempted";
  } else {
    status = isCorrect ? "correct" : "incorrect";
  }

  return (
    <div className="rounded-2xl glass-effect border border-border-default/20 p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-body font-semibold text-text-primary">
          Question {index + 1}
        </span>
        <Badge
          variant={
            status === "correct"
              ? "success"
              : status === "incorrect"
                ? "error"
                : "warning"
          }
        >
          {status === "correct"
            ? "Correct"
            : status === "incorrect"
              ? "Incorrect"
              : "Unattempted"}
        </Badge>
      </div>

      {/* Question text */}
      <div className="text-body text-text-primary leading-relaxed mb-4">
        <MathText text={questionText} />
      </div>

      {/* Options */}
      <div className="space-y-2">
        {options.map((opt) => {
          const isCorrectOpt = opt.key === correctOpt?.key;
          const isUserSelection = selectedOption === opt.key;
          const isWrongSelection = isUserSelection && !isCorrect;

          let bgClass = "bg-surface-tertiary border-border-default";
          if (isCorrectOpt) {
            bgClass = "bg-success/15 border-success";
          } else if (isWrongSelection) {
            bgClass = "bg-error/15 border-error";
          }

          return (
            <div
              key={opt.key}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${bgClass}`}
            >
              <span
                className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-caption font-semibold ${
                  isCorrectOpt
                    ? "bg-success/20 text-success"
                    : isWrongSelection
                      ? "bg-error/20 text-error"
                      : "bg-surface-hover text-text-secondary"
                }`}
              >
                {opt.key}
              </span>
              <span className="text-body text-text-primary flex-1">
                <MathText text={opt.text} />
              </span>
            </div>
          );
        })}
      </div>

      {/* Explanation */}
      {explanation && (
        <div className="mt-4 pt-4 border-t border-border-default/50">
          <p className="text-caption font-semibold text-text-secondary mb-2">
            Explanation
          </p>
          <div className="text-body text-text-primary leading-relaxed">
            <MathText text={explanation} />
          </div>
        </div>
      )}
    </div>
  );
}
