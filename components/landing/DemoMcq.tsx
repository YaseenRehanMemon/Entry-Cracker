"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import Link from "next/link";
import MathText from "@/components/ui/MathTextDynamic";
import MCQOption from "@/components/ui/MCQOption";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  Lock,
  Play,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { getGuestDemoCallbackUrl } from "@/lib/guest-demo-shared";

interface DemoChapter {
  id: string;
  name: string;
  slug: string;
  bookId: string;
  bookName: string;
  questionCount: number;
}

interface DemoRecommendation extends DemoChapter {
  examName: string;
  subjectName: string;
  label: string;
}

interface DemoSubject {
  key: string;
  examName: string;
  subjectName: string;
  label: string;
  chapters: DemoChapter[];
}

interface HardcodedQuestion {
  id: string;
  questionText: string;
  correctOption: string;
  options: { key: string; text: string }[];
  explanationLines: string[];
  insightLineIndex: number;
}

interface DemoQuestion {
  id: string;
  questionText: string;
  difficulty: string;
  explanation: string | null;
  correctOption: string | null;
  options: { id: string; key: string; text: string }[];
}

interface DemoMcqProps {
  subjects: DemoSubject[];
  autoStartFirstChapter?: boolean;
}

type Stage = "chooser" | "loading" | "practice" | "signup";
type QuestionSource = "hardcoded" | "api";

const EXAM_ORDER = ["MDCAT", "ECAT", "NET"];

const FEATURED_CHAPTER: DemoChapter = {
  id: "cmnafwtlzyyzi35tcc",
  name: "Chapter 3: Motion and Force",
  slug: "ch_03_motion_force",
  bookId: "cmnafwsmn52qli2gy3",
  bookName: "KIPS FUNG Physics",
  questionCount: 97,
};

const FEATURED_QUESTIONS: HardcodedQuestion[] = [
  {
    id: "cmnafwtsh5tluxdff70",
    questionText: "Which shows the correct relation between time of flight $T$ and maximum height $H$?",
    correctOption: "B",
    options: [
      { key: "A", text: "$H = \\dfrac{gT}{8}$" },
      { key: "B", text: "$H = \\dfrac{gT^2}{8}$" },
      { key: "C", text: "$H = \\dfrac{8g}{T^2}$" },
      { key: "D", text: "$H = \\dfrac{gT^2}{2}$" }
    ],
    explanationLines: [
      "Time of flight: $T = \\dfrac{2u\\sin\\theta}{g}$ $\\Rightarrow$ $u\\sin\\theta = \\dfrac{gT}{2}$",
      "Maximum height: $H = \\dfrac{(u\\sin\\theta)^2}{2g}$",
      "Substituting: $H = \\dfrac{\\left(\\dfrac{gT}{2}\\right)^2}{2g} = \\dfrac{g^2T^2}{4 \\cdot 2g} = \\dfrac{gT^2}{8}$",
      "Double the hang time → peak height quadruples. $H$ scales with $T^2$."
    ],
    insightLineIndex: 3
  },
  {
    id: "cmnafwtshsi06vi0j7h",
    questionText: "A block of mass $1\\,\\text{kg}$ is placed on a truck which accelerates at $5\\,\\text{ms}^{-2}$. The coefficient of static friction is $0.6$. The frictional force acting on the block is:",
    correctOption: "A",
    options: [
      { key: "A", text: "$5\\,\\text{N}$" },
      { key: "B", text: "$6\\,\\text{N}$" },
      { key: "C", text: "$5.88\\,\\text{N}$" },
      { key: "D", text: "$4.6\\,\\text{N}$" }
    ],
    explanationLines: [
      "Force needed to accelerate the block: $F = ma = 1 \\times 5 = 5\\,\\text{N}$",
      "Maximum static friction available: $f_{s,\\max} = \\mu_s mg = 0.6 \\times 1 \\times 9.8 = 5.88\\,\\text{N}$",
      "Since $5\\,\\text{N} < 5.88\\,\\text{N}$, friction does not reach its limit.",
      "Static friction is self-adjusting — it only provides exactly what is needed: $5\\,\\text{N}$."
    ],
    insightLineIndex: 3
  },
  {
    id: "cmnafwtsh99ia549s56",
    questionText: "A particle moves along the $x$-axis from $x_i$ to $x_f$. Which of the following results in the displacement with the largest magnitude?",
    correctOption: "B",
    options: [
      { key: "A", text: "$x_i = 4\\,\\text{m},\\; x_f = 6\\,\\text{m}$" },
      { key: "B", text: "$x_i = -4\\,\\text{m},\\; x_f = 8\\,\\text{m}$" },
      { key: "C", text: "$x_i = 4\\,\\text{m},\\; x_f = -2\\,\\text{m}$" },
      { key: "D", text: "$x_i = -4\\,\\text{m},\\; x_f = -8\\,\\text{m}$" }
    ],
    explanationLines: [
      "Displacement is defined as $\\Delta x = x_f - x_i$",
      "$|\\Delta x|$ for each: A: $|6-4|=2$ | B: $|8-(-4)|=12$ | C: $|-2-4|=6$ | D: $|-8-(-4)|=4$",
      "Maximum is $12\\,\\text{m}$ → Option B.",
      "Crossing zero (negative to positive) maximizes the total span — signs matter in displacement!"
    ],
    insightLineIndex: 3
  },
  {
    id: "cmnafwtshmazylu325f",
    questionText: "A frictionless inclined plane of length $20\\,\\text{m}$ has a maximum vertical height of $5\\,\\text{m}$. If an object of mass $2\\,\\text{kg}$ is placed on the plane, which of the following best approximates the net force on it?",
    correctOption: "A",
    options: [
      { key: "A", text: "$5\\,\\text{N}$" },
      { key: "B", text: "$10\\,\\text{N}$" },
      { key: "C", text: "$15\\,\\text{N}$" },
      { key: "D", text: "$20\\,\\text{N}$" }
    ],
    explanationLines: [
      "The net force along a frictionless incline: $F = mg\\sin\\theta$",
      "$\\sin\\theta = \\dfrac{h}{L} = \\dfrac{5}{20} = 0.25$",
      "$F = 2 \\times 10 \\times 0.25 = 5\\,\\text{N}$",
      "The incline reduces gravity by $\\sin\\theta$ — a gentler slope always means a smaller net force."
    ],
    insightLineIndex: 3
  },
  {
    id: "cmnafwtshjpmt94fx5q",
    questionText: "A ball is projected horizontally with a velocity of $5\\,\\text{m/s}$ from the top of a building $19.6\\,\\text{m}$ high. How long will the ball take to hit the ground?",
    correctOption: "B",
    options: [
      { key: "A", text: "$\\sqrt{2}\\,\\text{s}$" },
      { key: "B", text: "$2\\,\\text{s}$" },
      { key: "C", text: "$\\sqrt{3}\\,\\text{s}$" },
      { key: "D", text: "$3\\,\\text{s}$" }
    ],
    explanationLines: [
      "Horizontal and vertical motions are completely independent.",
      "The horizontal speed $(5\\,\\text{m/s})$ has zero effect on the fall time.",
      "Vertical free fall: $h = \\dfrac{1}{2}gt^2 \\Rightarrow t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2 \\times 19.6}{9.8}} = \\sqrt{4} = 2\\,\\text{s}$",
      "Same time as a ball dropped straight down — motion components never interfere with each other."
    ],
    insightLineIndex: 3
  }
];

const ENGINEERING_EXAMS = new Set(["ECAT", "NET"]);

export default function DemoMcq({ subjects, autoStartFirstChapter }: DemoMcqProps) {
  const exams = useMemo(() => {
    const uniqueExams = [...new Set(subjects.map((s) => s.examName))];
    return EXAM_ORDER.filter((e) => uniqueExams.includes(e));
  }, [subjects]);

  const [selectedExam, setSelectedExam] = useState(exams[0] ?? "");
  const [examDropdownOpen, setExamDropdownOpen] = useState(false);
  const [selectedSubjectKey, setSelectedSubjectKey] = useState("");
  const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("chooser");
  const [activeChapter, setActiveChapter] = useState<DemoChapter | null>(null);
  const [hardcodedQuestions, setHardcodedQuestions] = useState<HardcodedQuestion[]>([]);
  const [apiQuestions, setApiQuestions] = useState<DemoQuestion[]>([]);
  const [questionSource, setQuestionSource] = useState<QuestionSource>("hardcoded");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correctOption, setCorrectOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chapterNotice, setChapterNotice] = useState<string | null>(null);
  const [attemptedCount, setAttemptedCount] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [hasAutoStarted, setHasAutoStarted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const subjectsForExam = useMemo(
    () => subjects.filter((s) => s.examName === selectedExam),
    [subjects, selectedExam]
  );

  const selectedSubject = useMemo(
    () =>
      subjects.find((s) => s.key === selectedSubjectKey) ?? subjectsForExam[0] ?? null,
    [selectedSubjectKey, subjects, subjectsForExam]
  );

  const chapterMetaMap = useMemo(() => {
    const map = new Map<string, DemoRecommendation>();

    for (const subject of subjects) {
      for (const chapter of subject.chapters) {
        if (map.has(chapter.id)) continue;
        map.set(chapter.id, {
          ...chapter,
          examName: subject.examName,
          subjectName: subject.subjectName,
          label: subject.label,
        });
      }
    }

    if (!map.has(FEATURED_CHAPTER.id)) {
      map.set(FEATURED_CHAPTER.id, {
        ...FEATURED_CHAPTER,
        examName: "NET",
        subjectName: "Physics",
        label: "NET Physics",
      });
    }

    return map;
  }, [subjects]);

  const chapters = selectedSubject?.chapters ?? [];

  const currentHardcodedQuestion = hardcodedQuestions[currentIndex] ?? null;
  const currentApiQuestion = apiQuestions[currentIndex] ?? null;
  const currentQuestion = questionSource === "hardcoded" ? currentHardcodedQuestion : currentApiQuestion;
  const totalQuestions = questionSource === "hardcoded" ? hardcodedQuestions.length : apiQuestions.length;
  const callbackUrl = getGuestDemoCallbackUrl(activeChapter?.bookId, activeChapter?.id);
  const activeChapterMeta = activeChapter ? chapterMetaMap.get(activeChapter.id) ?? null : null;
  const recommendedChapters = useMemo(() => {
    const allChapters = Array.from(chapterMetaMap.values())
      .filter((chapter) => chapter.id !== activeChapter?.id)
      .sort((a, b) => {
        if (b.questionCount !== a.questionCount) return b.questionCount - a.questionCount;
        if (a.examName !== b.examName) return a.examName.localeCompare(b.examName);
        if (a.subjectName !== b.subjectName) return a.subjectName.localeCompare(b.subjectName);
        return a.bookName.localeCompare(b.bookName);
      });

    const pickFirst = (predicate: (chapter: DemoRecommendation) => boolean) =>
      allChapters.find(predicate) ?? null;

    const picks: DemoRecommendation[] = [];
    const addIfUnique = (chapter: DemoRecommendation | null) => {
      if (!chapter || picks.some((item) => item.id === chapter.id)) return;
      picks.push(chapter);
    };

    addIfUnique(pickFirst((chapter) => chapter.examName === "MDCAT"));
    addIfUnique(pickFirst((chapter) => ENGINEERING_EXAMS.has(chapter.examName)));

    for (const chapter of allChapters) {
      if (picks.length >= 2) break;
      addIfUnique(chapter);
    }

    return picks;
  }, [activeChapter?.id, chapterMetaMap]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if ((stage === "practice" || stage === "signup") && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentIndex, stage]);

  useEffect(() => {
    if (subjectsForExam.length > 0 && !selectedSubjectKey) {
      setSelectedSubjectKey(subjectsForExam[0].key);
    }
  }, [subjectsForExam, selectedSubjectKey]);

  useEffect(() => {
    if (!autoStartFirstChapter || hasAutoStarted || subjects.length === 0) return;

    setHasAutoStarted(true);
    setSelectedExam("NET");
    const netPhysics = subjects.find((s) => s.examName === "NET" && s.subjectName === "Physics");
    if (netPhysics) {
      setSelectedSubjectKey(netPhysics.key);
    }
    setActiveChapter(FEATURED_CHAPTER);
    setHardcodedQuestions(FEATURED_QUESTIONS);
    setQuestionSource("hardcoded");
    setCurrentIndex(0);
    resetQuestionState();
    setStage("practice");
  }, [autoStartFirstChapter, hasAutoStarted, subjects]);

  const resetQuestionState = () => {
    setSelectedOption(null);
    setCorrectOption(null);
    setIsCorrect(null);
    setShowExplanation(false);
    setExplanationLoading(false);
    setError(null);
  };

  const startChapter = async (chapter: DemoChapter) => {
    if (chapter.slug === "ch_03_motion_force" && chapter.bookName === "KIPS FUNG Physics") {
      setActiveChapter(FEATURED_CHAPTER);
      setHardcodedQuestions(FEATURED_QUESTIONS);
      setApiQuestions([]);
      setQuestionSource("hardcoded");
      setCurrentIndex(0);
      setAttemptedCount(0);
      resetQuestionState();
      setStage("practice");
      return;
    }

    setLoading(true);
    setStage("loading");
    setActiveChapter(chapter);
    setError(null);
    setChapterNotice(null);

    try {
      const res = await fetch(`/api/guest-demo/${chapter.id}/questions`, {
        cache: "no-store",
      });

      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        throw new Error("Unable to load questions. Please try again.");
      }

      if (!res.ok) {
        throw new Error(data.error || "Unable to start demo session");
      }

      if (data.signupRequired) {
        setApiQuestions([]);
        setStage("signup");
        return;
      }

      if (!data.questions || data.questions.length === 0) {
        throw new Error("This demo chapter is not ready yet");
      }

      setApiQuestions(data.questions ?? []);
      setHardcodedQuestions([]);
      setQuestionSource("api");
      setCurrentIndex(0);
      setAttemptedCount(data.chapter?.attemptedCount ?? 0);
      resetQuestionState();
      setStage("practice");
    } catch (err) {
      setStage("chooser");
      setActiveChapter(null);
      setError(err instanceof Error ? err.message : "Unable to start demo session");
    } finally {
      setLoading(false);
    }
  };

  const handleShowExplanation = () => {
    if (showExplanation || explanationLoading) return;
    setExplanationLoading(true);
    setTimeout(() => {
      setExplanationLoading(false);
      setShowExplanation(true);
    }, 500);
  };

  const handleSelect = (optionKey: string) => {
    if (!currentQuestion || selectedOption) return;

    let nextCorrectOption: string | null = null;
    if (questionSource === "hardcoded" && currentHardcodedQuestion) {
      nextCorrectOption = currentHardcodedQuestion.correctOption;
    } else if (questionSource === "api" && currentApiQuestion) {
      nextCorrectOption = currentApiQuestion.correctOption;
    }

    const nextIsCorrect = nextCorrectOption === optionKey;

    setSelectedOption(optionKey);
    setCorrectOption(nextCorrectOption);
    setIsCorrect(nextIsCorrect);
  };

  const handleNext = () => {
    const isLastQuestion = currentIndex >= totalQuestions - 1;

    if (isLastQuestion) {
      setStage("signup");
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    resetQuestionState();
  };

  const handleBackToChooser = () => {
    setStage("chooser");
    setActiveChapter(null);
    setHardcodedQuestions([]);
    setApiQuestions([]);
    setAttemptedCount(0);
    resetQuestionState();
  };

  const handleExamChange = (exam: string) => {
    setSelectedExam(exam);
    setExamDropdownOpen(false);
    const newSubjects = subjects.filter((s) => s.examName === exam);
    setSelectedSubjectKey(newSubjects[0]?.key ?? "");
    setSubjectDropdownOpen(false);
  };

  const handleSubjectChange = (key: string) => {
    setSelectedSubjectKey(key);
    setSubjectDropdownOpen(false);
  };

  if (subjects.length === 0) {
    return (
      <div className="w-full rounded-2xl border border-border-default bg-surface-secondary p-6 text-center">
        <p className="text-sm font-semibold text-text-primary">Demo session is not ready yet.</p>
        <p className="mt-2 text-sm text-text-secondary">Add free demo chapters to make the homepage launcher live.</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="w-full rounded-2xl border border-border-default bg-surface-secondary overflow-hidden shadow-lg scroll-mt-20"
    >
      {/* Compact Header */}
      <div className="border-b border-border-default bg-surface-tertiary/50 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-text-primary truncate sm:text-lg">
                {stage === "practice" && activeChapter ? activeChapter.name : "Try MCQ360 Free"}
              </h2>
              <p className="text-xs text-text-tertiary truncate sm:text-sm">
                {stage === "practice" && activeChapter
                  ? `${activeChapterMeta?.label ?? "Demo Session"} • ${activeChapter.bookName}`
                  : "Pick a subject and start solving"}
              </p>
            </div>
          </div>

          {stage === "practice" && (
            <button
              type="button"
              onClick={handleBackToChooser}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-border-default bg-surface-secondary px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}

          {stage === "chooser" && (
            <div className="shrink-0 rounded-full border border-border-default bg-surface-secondary px-3 py-1 text-xs font-semibold text-text-secondary">
              {exams.length} exams
            </div>
          )}
        </div>
      </div>

      {/* Chooser Stage */}
      {stage === "chooser" && (
        <div className="p-4 sm:p-6 space-y-4">
          {/* Dropdowns */}
          <div className="space-y-2 sm:space-y-0 sm:flex sm:gap-3">
            {/* Exam Dropdown */}
            <div className="relative sm:flex-1 sm:max-w-[160px]">
              <button
                type="button"
                onClick={() => {
                  setExamDropdownOpen(!examDropdownOpen);
                  setSubjectDropdownOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-tertiary px-3 py-2.5 text-left transition-colors hover:border-border-strong"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">Exam</p>
                  <p className="text-sm font-semibold text-text-primary truncate">{selectedExam}</p>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-text-tertiary transition-transform shrink-0",
                    examDropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {examDropdownOpen && (
                <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-lg border border-border-default bg-surface-secondary shadow-lg overflow-hidden">
                  {exams.map((exam) => (
                    <button
                      key={exam}
                      type="button"
                      onClick={() => handleExamChange(exam)}
                      className={cn(
                        "w-full px-3 py-2.5 text-left text-sm font-semibold transition-colors",
                        "hover:bg-surface-hover border-b border-border-default last:border-b-0",
                        selectedExam === exam && "bg-accent/5 text-accent"
                      )}
                    >
                      {exam}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Subject Dropdown */}
            <div className="relative sm:flex-1 sm:max-w-[180px]">
              <button
                type="button"
                onClick={() => {
                  setSubjectDropdownOpen(!subjectDropdownOpen);
                  setExamDropdownOpen(false);
                }}
                className="w-full flex items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-tertiary px-3 py-2.5 text-left transition-colors hover:border-border-strong"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">Subject</p>
                  <p className="text-sm font-semibold text-text-primary truncate">
                    {selectedSubject?.subjectName ?? "Select"}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-text-tertiary transition-transform shrink-0",
                    subjectDropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {subjectDropdownOpen && subjectsForExam.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-lg border border-border-default bg-surface-secondary shadow-lg overflow-hidden">
                  {subjectsForExam.map((subject) => (
                    <button
                      key={subject.key}
                      type="button"
                      onClick={() => handleSubjectChange(subject.key)}
                      className={cn(
                        "w-full px-3 py-2.5 text-left transition-colors border-b border-border-default last:border-b-0",
                        "hover:bg-surface-hover",
                        selectedSubjectKey === subject.key && "bg-accent/5"
                      )}
                    >
                      <p className="text-sm font-semibold text-text-primary">{subject.subjectName}</p>
                      <p className="text-xs text-text-tertiary">{subject.chapters.length} chapters</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Notices */}
          {chapterNotice && (
            <div className="rounded-lg border border-success/20 bg-success/10 px-3 py-2 text-sm text-success">
              {chapterNotice}
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-400">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Chapter Grid */}
          {chapters.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {chapters.map((chapter) => (
                <div
                  key={chapter.id}
                  className="rounded-lg border border-border-default bg-surface-tertiary p-3 transition-colors hover:border-border-strong hover:bg-surface-hover"
                >
                  <p className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
                    {selectedSubject?.label}
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold text-text-primary truncate">{chapter.name}</h3>
                  <p className="text-sm font-medium text-text-primary truncate">{chapter.bookName}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs">
                    <span className="text-text-tertiary">{chapter.questionCount.toLocaleString()} MCQs</span>
                    <span className="text-success font-medium">Free</span>
                  </div>
                  <Button
                    size="sm"
                    className="mt-2 w-full bg-accent text-white hover:bg-accent-hover"
                    onClick={() => startChapter(chapter)}
                    loading={loading && activeChapter?.id === chapter.id}
                  >
                    <Play className="h-3 w-3" />
                    Start
                  </Button>
                </div>
              ))}
            </div>
          )}

          {chapters.length === 0 && selectedSubject && (
            <div className="rounded-lg border border-border-default bg-surface-tertiary p-4 text-center text-sm text-text-secondary">
              No demo chapters available for {selectedSubject.subjectName}
            </div>
          )}
        </div>
      )}

      {/* Loading Stage */}
      {stage === "loading" && (
        <div className="flex min-h-[280px] items-center justify-center p-6 sm:min-h-[320px]">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-accent/20 border-t-accent" />
            <p className="mt-4 text-sm font-medium text-text-primary">Loading questions...</p>
            <p className="mt-1 text-xs text-text-tertiary">Preparing your demo session</p>
          </div>
        </div>
      )}

      {/* Practice Stage - Hardcoded Questions */}
      {stage === "practice" && questionSource === "hardcoded" && currentHardcodedQuestion && activeChapter && (
        <div className="p-4 sm:p-6 space-y-4">
          {/* Progress Bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-surface-tertiary overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / FEATURED_QUESTIONS.length) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-medium text-text-tertiary">
              {currentIndex + 1}/{FEATURED_CHAPTER.questionCount}
            </span>
          </div>

          {/* Question */}
          <div className="rounded-lg border border-border-default bg-surface-tertiary p-4 sm:p-5">
            <p className="text-base leading-relaxed text-text-primary sm:text-lg">
              <MathText text={currentHardcodedQuestion.questionText} />
            </p>
          </div>

          {/* Options */}
          <div className="space-y-2">
            {currentHardcodedQuestion.options.map((option) => {
              let state: "default" | "selected" | "correct" | "wrong" | "disabled" = "default";
              if (selectedOption) {
                if (option.key === correctOption) state = "correct";
                else if (option.key === selectedOption) state = "wrong";
              }

              return (
                <MCQOption
                  key={option.key}
                  optionKey={option.key}
                  text={option.text}
                  state={state}
                  onClick={() => handleSelect(option.key)}
                  disabled={Boolean(selectedOption)}
                />
              );
            })}
          </div>

          {/* Hint */}
          {!selectedOption && (
            <p className="text-center text-xs text-text-tertiary">Select an option to see the answer</p>
          )}

          {/* Result + Explanation */}
          {selectedOption && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
              {/* Result Indicator */}
              <div className="flex items-center justify-center py-2">
                <div
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold shadow-sm border",
                    isCorrect 
                      ? "bg-success/10 text-success border-success/20" 
                      : "bg-error/10 text-error border-error/20"
                  )}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>{isCorrect ? "Brilliant! Correct Answer" : "Not quite right"}</span>
                </div>
              </div>

              {!showExplanation ? (
                <div className="flex flex-col gap-3">
                  <Button
                    className="w-full bg-accent text-white hover:bg-accent-hover h-12 text-base font-bold shadow-md hover:shadow-accent/20 transition-all"
                    onClick={handleShowExplanation}
                    loading={explanationLoading}
                  >
                    <Sparkles className="h-5 w-5" />
                    Reveal Detailed AI Explanation
                  </Button>
                  <button 
                    onClick={handleNext}
                    className="text-text-tertiary text-sm font-medium hover:text-text-secondary transition-colors text-center"
                  >
                    Skip to Next Question
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
                  {/* Explanation Box */}
                  <div className="rounded-xl border border-border-default bg-surface-tertiary p-5 shadow-inner relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-accent/50" />
                    <div className="flex items-center gap-2 mb-4">
                      <div className="p-1 rounded bg-accent/10">
                        <Sparkles className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-accent">AI Step-by-Step Analysis</p>
                    </div>
                    
                    <div className="space-y-3">
                      {currentHardcodedQuestion.explanationLines.map((line, idx) => {
                        const isInsight = idx === currentHardcodedQuestion.insightLineIndex;
                        return (
                          <div
                            key={idx}
                            className={cn(
                              "text-[15px] leading-relaxed",
                              isInsight 
                                ? "text-accent font-semibold p-3 rounded-lg bg-accent/5 border border-accent/10 mt-4" 
                                : "text-text-secondary pl-1"
                            )}
                          >
                            {isInsight && (
                              <div className="flex items-center gap-2 mb-1">
                                <Lightbulb className="h-4 w-4" />
                                <span className="text-[10px] uppercase tracking-tighter">Key Insight</span>
                              </div>
                            )}
                            <MathText text={line} />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <Button
                    className="w-full bg-accent text-white hover:bg-accent-hover h-12 text-base font-bold shadow-lg hover:shadow-accent/30 transition-all"
                    onClick={handleNext}
                  >
                    Next Question
                    <ArrowRight className="h-5 w-5 ml-1" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Practice Stage - API Questions */}
      {stage === "practice" && questionSource === "api" && currentApiQuestion && activeChapter && (
        <div className="p-4 sm:p-6 space-y-4">
          {/* Progress Bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-surface-tertiary overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / apiQuestions.length) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-medium text-text-tertiary">
              {attemptedCount + currentIndex + 1}/{activeChapter.questionCount}
            </span>
          </div>

          {/* Question */}
          <div className="rounded-lg border border-border-default bg-surface-tertiary p-4 sm:p-5">
            <p className="text-base leading-relaxed text-text-primary sm:text-lg">
              <MathText text={currentApiQuestion.questionText} />
            </p>
          </div>

          {/* Options */}
          <div className="space-y-2">
            {currentApiQuestion.options.map((option) => {
              let state: "default" | "selected" | "correct" | "wrong" | "disabled" = "default";
              if (selectedOption) {
                if (option.key === correctOption) state = "correct";
                else if (option.key === selectedOption) state = "wrong";
              }

              return (
                <MCQOption
                  key={option.id}
                  optionKey={option.key}
                  text={option.text}
                  state={state}
                  onClick={() => handleSelect(option.key)}
                  disabled={Boolean(selectedOption)}
                />
              );
            })}
          </div>

          {/* Hint */}
          {!selectedOption && (
            <p className="text-center text-xs text-text-tertiary">Select an option to see the answer</p>
          )}

          {/* Result + Explanation */}
          {selectedOption && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
              {/* Result Indicator */}
              <div className="flex items-center justify-center py-2">
                <div
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold shadow-sm border",
                    isCorrect 
                      ? "bg-success/10 text-success border-success/20" 
                      : "bg-error/10 text-error border-error/20"
                  )}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>{isCorrect ? "Brilliant! Correct Answer" : "Not quite right"}</span>
                </div>
              </div>

              {!showExplanation ? (
                <div className="flex flex-col gap-3">
                  <Button
                    className="w-full bg-accent text-white hover:bg-accent-hover h-12 text-base font-bold shadow-md hover:shadow-accent/20 transition-all"
                    onClick={handleShowExplanation}
                    loading={explanationLoading}
                  >
                    <Sparkles className="h-5 w-5" />
                    Reveal Detailed AI Explanation
                  </Button>
                  <button 
                    onClick={handleNext}
                    className="text-text-tertiary text-sm font-medium hover:text-text-secondary transition-colors text-center"
                  >
                    Skip to Next Question
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
                  <div className="rounded-xl border border-border-default bg-surface-tertiary p-5 shadow-inner relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-accent/50" />
                    <div className="flex items-center gap-2 mb-4">
                      <div className="p-1 rounded bg-accent/10">
                        <Sparkles className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-accent">AI Step-by-Step Analysis</p>
                    </div>
                    <div className="text-[15px] leading-relaxed text-text-secondary pl-1">
                      {currentApiQuestion.explanation ? (
                        <MathText text={currentApiQuestion.explanation} />
                      ) : (
                        "Explanation is not available for this question yet."
                      )}
                    </div>
                  </div>

                  <Button
                    className="w-full bg-accent text-white hover:bg-accent-hover h-12 text-base font-bold shadow-lg hover:shadow-accent/30 transition-all"
                    onClick={handleNext}
                  >
                    Next Question
                    <ArrowRight className="h-5 w-5 ml-1" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Signup Stage */}
      {stage === "signup" && (
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
          <div className="rounded-2xl border border-warning/20 bg-warning/10 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-warning/20 bg-surface-secondary text-warning">
                <Lock className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-warning">
                  Demo Chapter Completed
                </p>
                <h3 className="mt-1 text-xl font-bold text-text-primary sm:text-2xl">
                  Continue this chapter from your account
                </h3>
                <p className="mt-2 text-sm text-text-secondary sm:text-base">
                  {activeChapter?.name}
                  {activeChapter ? ` from ${activeChapter.bookName}` : ""} is locked now. Sign up or sign in to continue this exact chapter.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2 sm:gap-3">
              <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="block">
                <Button className="w-full bg-accent text-white hover:bg-accent-hover">Create Free Account</Button>
              </Link>
              <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="block">
                <Button variant="secondary" className="w-full">Sign In</Button>
              </Link>
            </div>
          </div>

          {recommendedChapters.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-text-tertiary">
                    Watch Next Style Demo Picks
                  </p>
                  <h4 className="mt-1 text-lg font-bold text-text-primary">Try another demo chapter</h4>
                </div>
                <span className="rounded-full border border-border-default bg-surface-tertiary px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                  No login needed
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {recommendedChapters.map((chapter) => (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => startChapter(chapter)}
                    className="group rounded-2xl border border-border-default bg-surface-tertiary p-4 text-left transition-all hover:border-border-strong hover:bg-surface-hover"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-accent">
                            {chapter.examName}
                          </span>
                          <span className="rounded-full border border-border-default px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-text-secondary">
                            {chapter.subjectName}
                          </span>
                        </div>
                        <h5 className="mt-3 text-base font-bold text-text-primary">{chapter.bookName}</h5>
                        <p className="mt-1 text-sm text-text-secondary">{chapter.name}</p>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent transition-transform group-hover:scale-105">
                        <Play className="h-4 w-4" />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-border-default pt-3">
                      <span className="text-xs font-medium text-text-tertiary">
                        {chapter.questionCount.toLocaleString()} MCQs
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
                        Try Demo
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleBackToChooser}
            className="w-full text-center text-xs text-text-tertiary hover:text-text-primary transition-colors"
          >
            Back to demo selection
          </button>
        </div>
      )}
    </div>
  );
}
