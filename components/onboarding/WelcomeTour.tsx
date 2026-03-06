"use client";

import { useState, useEffect } from "react";
import { X, ArrowRight, ArrowLeft, BookOpen, Target, BarChart3, Bookmark } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface Step {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const STEPS: Step[] = [
  {
    title: "Select Your Focus",
    description: "Choose your primary exam to help us personalize your preparation journey.",
    icon: Target,
    color: "bg-accent",
  },
  {
    title: "Welcome to EntryCracker",
    description: "Your one-stop platform for MDCAT and ECAT preparation. Practice thousands of MCQs with detailed explanations.",
    icon: BookOpen,
    color: "bg-accent",
  },
  {
    title: "Practice Mode",
    description: "Learn at your own pace with instant feedback. Get detailed explanations for every question.",
    icon: Target,
    color: "bg-success",
  },
  {
    title: "Track Your Progress",
    description: "View detailed analytics of your performance. Identify weak areas and focus your study time effectively.",
    icon: BarChart3,
    color: "bg-warning",
  },
  {
    title: "Bookmark Questions",
    description: "Save important questions for later review. Create your personal collection of challenging MCQs.",
    icon: Bookmark,
    color: "bg-accent",
  },
];

interface WelcomeTourProps {
  onComplete: () => void;
}

export default function WelcomeTour({ onComplete }: WelcomeTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  const saveGoal = async (goal: string) => {
    try {
      // First get current name to avoid overwriting with placeholder
      const res = await fetch("/api/settings");
      const data = await res.json();
      
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          section: "profile", 
          academicGoals: [goal], 
          name: data.user?.name || "Student" 
        }),
      });
    } catch (err) {
      console.error("Failed to save goal:", err);
    }
  };

  const handleNext = () => {
    if (currentStep === 0 && !selectedGoal) {
      // Don't allow proceeding from focus step without selection
      return;
    }
    if (currentStep === STEPS.length - 1) {
      onComplete();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep === 0) {
      onComplete();
    } else {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const step = STEPS[currentStep];
  const Icon = step.icon;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-primary rounded-lg border border-border-default max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-default">
          <h2 className="text-h3 text-text-primary">
            Step {currentStep + 1} of {STEPS.length}
          </h2>
          <Button variant="ghost" size="sm" onClick={handleSkip}>
            <X className="h-4 w-4" />
            Skip
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className={cn("w-16 h-16 rounded-lg flex items-center justify-center mb-4", step.color)}>
            <Icon className="h-8 w-8 text-white" />
          </div>

          <h3 className="text-h2 text-text-primary mb-2">{step.title}</h3>
          <p className="text-body text-text-secondary leading-relaxed">{step.description}</p>

          {currentStep === 0 && (
            <div className="grid grid-cols-2 gap-3 mt-6">
              {["MDCAT", "ECAT", "NUST", "NUMS"].map((goal) => (
                <button
                  key={goal}
                  onClick={() => {
                    setSelectedGoal(goal);
                    saveGoal(goal);
                  }}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-center font-bold",
                    selectedGoal === goal
                      ? "border-accent bg-accent-subtle text-accent shadow-md"
                      : "border-border-default bg-surface-secondary text-text-secondary hover:border-accent/40"
                  )}
                >
                  {goal}
                </button>
              ))}
            </div>
          )}

          {/* Progress dots */}
          <div className="flex items-center gap-2 mt-6 justify-center">
            {STEPS.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-colors",
                  index === currentStep ? "bg-accent" : "bg-surface-tertiary hover:bg-surface-hover"
                )}
                aria-label={`Go to step ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border-default bg-surface-tertiary">
          <Button variant="secondary" onClick={handlePrev}>
            {currentStep === 0 ? "Skip" : "Back"}
          </Button>
          <Button onClick={handleNext}>
            {currentStep === STEPS.length - 1 ? "Get Started" : "Next"}
            {currentStep < STEPS.length - 1 && <ArrowRight className="h-4 w-4 ml-1" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
