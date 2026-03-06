"use client";

import { useState, useEffect, ReactNode } from "react";
import { useSession } from "next-auth/react";
import WelcomeTour from "@/components/onboarding/WelcomeTour";
import { hasCompletedOnboarding, markOnboardingCompleted } from "@/lib/onboarding";

interface OnboardingProviderProps {
  children: ReactNode;
}

export default function OnboardingProvider({ children }: OnboardingProviderProps) {
  const { data: session } = useSession();
  const [showTour, setShowTour] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Only show tour if user is logged in and hasn't completed it
    if (session?.user?.id && !hasCompletedOnboarding()) {
      setShowTour(true);
    }
    setIsLoaded(true);
  }, [session]);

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
