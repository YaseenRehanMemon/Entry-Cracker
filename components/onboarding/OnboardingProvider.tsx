"use client";

import { useState, useEffect, ReactNode } from "react";
import WelcomeTour from "@/components/onboarding/WelcomeTour";
import { hasCompletedOnboarding, markOnboardingCompleted } from "@/lib/onboarding";

interface OnboardingProviderProps {
  children: ReactNode;
}

export default function OnboardingProvider({ children }: OnboardingProviderProps) {
  const [showTour, setShowTour] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Check onboarding status after mount (client-side only)
    const completed = hasCompletedOnboarding();
    if (!completed) {
      setShowTour(true);
    }
    setIsLoaded(true);
  }, []);

  const handleTourComplete = () => {
    markOnboardingCompleted();
    setShowTour(false);
  };

  // Don't render until we know onboarding status
  if (!isLoaded) {
    return null;
  }

  return (
    <>
      {showTour && <WelcomeTour onComplete={handleTourComplete} />}
      {children}
    </>
  );
}
