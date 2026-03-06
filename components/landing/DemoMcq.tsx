"use client";

import { useState } from "react";
import MathText from "@/components/ui/MathTextDynamic";
import { CheckCircle2, XCircle, Sparkles, Loader2, ArrowRight, RotateCcw } from "lucide-react";
import Button from "@/components/ui/Button";

const SHOWCASE_QUESTIONS = [
  {
    id: "demo-1",
    subject: "Physics",
    topic: "Projectile Motion",
    question: "A projectile is thrown at an angle of $30^\\circ$ with the horizontal having kinetic energy $K$. What is its kinetic energy at the highest point?",
    options: [
      { key: "A", text: "$K/2$", isCorrect: false },
      { key: "B", text: "$K/4$", isCorrect: false },
      { key: "C", text: "$3K/4$", isCorrect: true },
      { key: "D", text: "$Zero$", isCorrect: false },
    ],
    explanation: "At the highest point, the vertical component of velocity $v_y = 0$. Only the horizontal component $v_x = v \\cos \\theta$ remains. \n\n Since $KE = \\frac{1}{2} m v^2$, at the highest point: \n $KE_{top} = \\frac{1}{2} m (v \\cos 30^\\circ)^2 = \\frac{1}{2} m v^2 \\cos^2 30^\\circ$ \n Since $\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$, then $\\cos^2 30^\\circ = \\frac{3}{4}$. \n Therefore, $KE_{top} = K \\cdot \\frac{3}{4} = \\frac{3K}{4}$."
  },
  {
    id: "demo-2",
    subject: "Biology",
    topic: "Genetics",
    question: "In a dihybrid cross ($AaBb \\times AaBb$), what is the probability of getting an offspring with the genotype $aabb$?",
    options: [
      { key: "A", text: "1/4", isCorrect: false },
      { key: "B", text: "1/16", isCorrect: true },
      { key: "C", text: "9/16", isCorrect: false },
      { key: "D", text: "3/16", isCorrect: false },
    ],
    explanation: "According to Mendel's Law of Independent Assortment, the probability of homozygous recessive for each trait is $1/4$. \n\n For trait A ($aa$): $1/4$ \n For trait B ($bb$): $1/4$ \n\n Since they assort independently, we multiply their probabilities: \n $1/4 \\times 1/4 = 1/16$."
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
        <div className="space-y-2.5">
          {q.options.map((opt) => {
            const isSelected = selected === opt.key;
            const showResult = selected !== null;
            const isOptCorrect = opt.isCorrect;

            let bgColor = "bg-transparent border-border-default hover:border-border-strong hover:bg-surface-hover";
            let textColor = "text-text-primary dark:text-slate-300";

            if (showResult) {
              if (isOptCorrect) {
                bgColor = "bg-emerald-500/25 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.15)]";
                textColor = "text-emerald-600 dark:text-emerald-400 font-black";
              } else if (isSelected) {
                bgColor = "bg-rose-500/25 border-rose-500/60 shadow-[0_0_15px_rgba(239,68,68,0.15)]";
                textColor = "text-rose-600 dark:text-rose-400 font-black";
              } else {
                bgColor = "bg-transparent border-border-default opacity-40";
                textColor = "text-text-tertiary dark:text-slate-50";
              }
            }

            return (
              <button
                key={opt.key}
                disabled={selected !== null}
                onClick={() => handleSelect(opt.key)}
                className={`w-full text-left p-3.5 sm:p-4 rounded-xl border ${bgColor} transition-all duration-200 group relative flex items-start gap-3 cursor-pointer overflow-hidden`}
              >
                {/* Vertical Accent for Demo */}
                {showResult && (isOptCorrect || isSelected) && (
                  <div className={`absolute inset-y-0 left-0 w-[10px] ${isOptCorrect ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                )}
                
                <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border ${isSelected ? 'border-current' : 'border-border-strong dark:border-slate-600'} flex items-center justify-center shrink-0 mt-0.5 text-[10px] sm:text-xs font-black ${textColor} ${showResult && (isOptCorrect || isSelected) ? 'ml-1.5' : ''}`}>
                  {opt.key}
                </div>
                <div className={`text-sm sm:text-base font-medium ${textColor}`}>
                  <MathText text={opt.text} />
                </div>
                {showResult && isOptCorrect && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 ml-auto shrink-0 animate-scale-in" strokeWidth={3} />
                )}
                {showResult && isSelected && !isOptCorrect && (
                  <XCircle className="h-5 w-5 text-rose-500 ml-auto shrink-0 animate-scale-in" strokeWidth={3} />
                )}
              </button>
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
            <div className={`flex items-center gap-3 p-3 rounded-lg ${isCorrect ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
              {isCorrect ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              <span className="font-bold">{isCorrect ? "Correct! Excellent work." : "Oops! Incorrect answer."}</span>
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
