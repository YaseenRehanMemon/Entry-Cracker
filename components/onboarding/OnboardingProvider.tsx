"use client";

import { ReactNode, useState } from "react";
import { useSession } from "next-auth/react";
import WelcomeTour from "@/components/onboarding/WelcomeTour";
import { markOnboardingCompleted } from "@/lib/onboarding";

interface OnboardingProviderProps {
  children: ReactNode;
}

export default function OnboardingProvider({ children }: OnboardingProviderProps) {
  const { data: session } = useSession();
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false);
  const userGoals = session?.user?.academicGoals;
  const hasGoals = Boolean(userGoals && userGoals.length > 0);
  const showTour = Boolean(session?.user?.id && !dismissedThisVisit && !hasGoals);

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
