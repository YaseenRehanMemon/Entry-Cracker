"use client";

import { ReactNode, useState } from "react";
import { useSession } from "next-auth/react";
import WelcomeTour from "@/components/onboarding/WelcomeTour";
import { markOnboardingCompleted, hasCompletedOnboarding } from "@/lib/onboarding";

interface OnboardingProviderProps {
  children: ReactNode;
}

export default function OnboardingProvider({ children }: OnboardingProviderProps) {
  const { data: session } = useSession();
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false);
  const showTour = Boolean(session?.user?.id && !dismissedThisVisit && !hasCompletedOnboarding());

  const handleTourComplete = () => {
    markOnboardingCompleted();
    setDismissedThisVisit(true);
  };

  return (
    <>
      {showTour && <WelcomeTour onComplete={handleTourComplete} />}
      {children}
    </>
  );
}
