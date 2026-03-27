"use client";

import { useState } from "react";
import MathText from "@/components/ui/MathTextDynamic";
import MCQOption from "@/components/ui/MCQOption";
import { CheckCircle2, XCircle, Sparkles, Loader2, ArrowRight, RotateCcw } from "lucide-react";
import Button from "@/components/ui/Button";

const SHOWCASE_QUESTIONS = [
  {
    id: "demo-1",
    subject: "Physics",
    topic: "Alternating Current",
    difficulty: "MDCAT 2023",
    question: "An AC source of $V = 220\\sin(314t)$ volts is connected across a pure resistor of $50\\Omega$. What is the peak current?",
    options: [
      { key: "A", text: "$2.2$ A", isCorrect: false },
      { key: "B", text: "$4.4$ A", isCorrect: true },
      { key: "C", text: "$3.1$ A", isCorrect: false },
      { key: "D", text: "$6.2$ A", isCorrect: false },
    ],
    explanation: "Given: $V = 220\\sin(314t)$ \n\n Comparing with $V = V_0\\sin(\\omega t)$, the **peak voltage** $V_0 = 220$ V \n\n For a pure resistor: $I_0 = \\frac{V_0}{R}$ \n\n $I_0 = \\frac{220}{50} = \\boxed{4.4\\text{ A}}$"
  },
  {
    id: "demo-2",
    subject: "Chemistry",
    topic: "Electrochemistry",
    difficulty: "MDCAT 2022",
    question: "How much charge is required to deposit $108$ g of silver at cathode from $AgNO_3$ solution? (Molar mass of Ag = $108$ g/mol, $F = 96500$ C)",
    options: [
      { key: "A", text: "$96500$ C", isCorrect: true },
      { key: "B", text: "$48250$ C", isCorrect: false },
      { key: "C", text: "$193000$ C", isCorrect: false },
      { key: "D", text: "$289500$ C", isCorrect: false },
    ],
    explanation: "**Reaction at cathode:** $Ag^+ + e^- \\rightarrow Ag$ \n\n $\\bullet$ 1 mol of $e^-$ deposits 1 mol of Ag \n\n $\\bullet$ Moles of Ag: $n = \\frac{108}{108} = 1$ mol \n\n $\\bullet$ Charge needed: $Q = nF = 1 \\times 96500 = \\boxed{96500\\text{ C}}$"
  },
  {
    id: "demo-3",
    subject: "Mathematics",
    topic: "Integration",
    difficulty: "ECAT 2023",
    question: "Evaluate: $\\displaystyle\\int_0^{\\pi/2} \\sin^3 x \\cos^2 x \\, dx$",
    options: [
      { key: "A", text: "$\\frac{2}{15}$", isCorrect: true },
      { key: "B", text: "$\\frac{1}{5}$", isCorrect: false },
      { key: "C", text: "$\\frac{4}{15}$", isCorrect: false },
      { key: "D", text: "$\\frac{1}{15}$", isCorrect: false },
    ],
    explanation: "Let $u = \\cos x$, then $du = -\\sin x \\, dx$ \n\n $I = \\int_0^{\\pi/2} \\sin^2 x \\cos^2 x \\cdot \\sin x \\, dx$ \n\n $= \\int_0^{\\pi/2} (1-\\cos^2 x)\\cos^2 x \\cdot \\sin x \\, dx$ \n\n $= \\int_1^0 (1-u^2)u^2(-du) = \\int_0^1 (u^2 - u^4)\\, du$ \n\n $= \\left[\\frac{u^3}{3} - \\frac{u^5}{5}\\right]_0^1 = \\frac{1}{3} - \\frac{1}{5} = \\boxed{\\frac{2}{15}}$"
  },
  {
    id: "demo-4",
    subject: "Biology",
    topic: "Human Physiology",
    difficulty: "MDCAT 2021",
    question: "During inspiration, the diaphragm becomes:",
    options: [
      { key: "A", text: "Flattened", isCorrect: true },
      { key: "B", text: "Dome-shaped", isCorrect: false },
      { key: "C", text: "Relaxed", isCorrect: false },
      { key: "D", text: "Stationary", isCorrect: false },
    ],
    explanation: "**During Inspiration (Breathing In):** \n\n $\\checkmark$ Diaphragm **contracts** and becomes **flattened** \n\n $\\checkmark$ Intercostal muscles contract, ribs move up & out \n\n $\\checkmark$ Thoracic volume $\\uparrow$, pressure $\\downarrow$ \n\n $\\checkmark$ Air rushes into lungs \n\n **During Expiration:** Diaphragm relaxes & becomes dome-shaped"
  },
  {
    id: "demo-5",
    subject: "Physics",
    topic: "Modern Physics",
    difficulty: "MDCAT 2023",
    question: "If the kinetic energy of an electron is doubled, the de Broglie wavelength becomes:",
    options: [
      { key: "A", text: "$\\sqrt{2}$ times", isCorrect: false },
      { key: "B", text: "$\\frac{1}{\\sqrt{2}}$ times", isCorrect: true },
      { key: "C", text: "2 times", isCorrect: false },
      { key: "D", text: "$\\frac{1}{2}$ times", isCorrect: false },
    ],
    explanation: "**de Broglie wavelength:** $\\lambda = \\frac{h}{p} = \\frac{h}{\\sqrt{2mK}}$ \n\n For initial KE $K_1 = K$: $\\lambda_1 = \\frac{h}{\\sqrt{2mK}}$ \n\n For KE $K_2 = 2K$: $\\lambda_2 = \\frac{h}{\\sqrt{2m(2K)}} = \\frac{h}{\\sqrt{4mK}} = \\frac{\\lambda_1}{\\sqrt{2}}$ \n\n $\\therefore \\lambda_2 = \\boxed{\\frac{\\lambda_1}{\\sqrt{2}}}$"
  }
];

export default function DemoMcq() {
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loadingExpl, setLoadingExpl] = useState(false);

  const q = SHOWCASE_QUESTIONS[qIdx];
  const isCorrect = selected === q.options.find(o => o.isCorrect)?.key;

  const handleSelect = (key: string) => {
    if (selected) return;
    setSelected(key);
  };

  const handleShowExpl = () => {
    setLoadingExpl(true);
    setTimeout(() => {
      setLoadingExpl(false);
      setShowExplanation(true);
    }, 800);
  };

  const nextQuestion = () => {
    setQIdx((prev) => (prev + 1) % SHOWCASE_QUESTIONS.length);
    setSelected(null);
    setShowExplanation(false);
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-surface-secondary backdrop-blur-xl rounded-2xl p-4 sm:p-6 shadow-xl border border-border-default dark:bg-[#111827]/80 dark:border-white/[0.08] animate-fade-in min-h-[480px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 border-b border-border-default pb-4 dark:border-slate-700/50">
        <div className="flex items-center gap-3">
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
            {q.subject}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-text-secondary dark:text-slate-300">{q.topic}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-text-tertiary uppercase tracking-wider dark:text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="hidden xs:inline">Interactive Demo</span>
          <span className="xs:hidden">Demo</span>
        </div>
      </div>

      {/* Question */}
      <div className="flex-grow space-y-5">
        <div className="text-base sm:text-lg text-text-primary font-medium leading-relaxed dark:text-white">
          <MathText text={q.question} />
        </div>

        {/* Options */}
        <div className="space-y-3">
          {q.options.map((opt) => {
            const isSelected = selected === opt.key;
            
            let state: "default" | "selected" | "correct" | "wrong" | "disabled" = "default";
            if (selected) {
              if (opt.isCorrect) state = "correct";
              else if (isSelected) state = "wrong";
              else state = "default";
            } else if (isSelected) {
              state = "selected";
            }

            return (
              <MCQOption
                key={opt.key}
                optionKey={opt.key}
                text={opt.text}
                state={state}
                onClick={() => handleSelect(opt.key)}
                disabled={selected !== null}
              />
            );
          })}
        </div>
      </div>

      {/* Footer / Results */}
      <div className="mt-8 pt-6 border-t border-border-default dark:border-slate-800/50">
        {!selected ? (
          <p className="text-center text-sm text-text-tertiary italic">
            Select an option to see the magic happen...
          </p>
        ) : (
          <div className="space-y-4 animate-slide-up">
            <div className={`flex items-center gap-3 p-3 rounded-lg border ${isCorrect ? "bg-success/15 border-success text-success" : "bg-error/15 border-error text-error"}`}>
              <div className={`w-8 h-8 rounded-md flex items-center justify-center ${isCorrect ? "bg-success/20" : "bg-error/20"}`}>
                {isCorrect ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              </div>
              <span className="font-semibold">{isCorrect ? "Correct! Excellent work." : "Oops! Incorrect answer."}</span>
            </div>

            {!showExplanation ? (
              <Button 
                onClick={handleShowExpl} 
                className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 py-6 text-white"
                loading={loadingExpl}
              >
                <Sparkles className="h-4 w-4" /> Explain with AI
              </Button>
            ) : (
              <div className="bg-surface-tertiary rounded-xl p-4 border border-border-default dark:bg-slate-800/50 dark:border-indigo-500/20 animate-fade-in">
                <div className="flex items-center gap-2 mb-3 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-tighter">
                  <Sparkles className="h-3 w-3" /> AI Explanation
                </div>
                <div className="text-sm text-text-secondary dark:text-slate-300 leading-relaxed overflow-y-auto max-h-40 pr-2 custom-scrollbar">
                  <MathText text={q.explanation} />
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={nextQuestion} 
                  className="w-full mt-4 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Try Next Question <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}
            
            {!showExplanation && (
               <button 
                onClick={nextQuestion} 
                className="w-full text-center text-xs text-text-tertiary hover:text-text-secondary transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Try Another Question
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
