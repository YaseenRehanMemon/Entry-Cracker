"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";

export default function AuthError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="w-full max-w-[400px] mx-auto text-center">
      <div className="w-12 h-12 rounded-md bg-error-bg flex items-center justify-center mx-auto mb-4">
        <AlertTriangle className="h-6 w-6 text-error" />
      </div>
      <h2 className="text-h2 text-text-primary mb-1">Something went wrong</h2>
      <p className="text-body-sm text-text-secondary mb-4">
        An error occurred. Please try again.
      </p>
      <Button onClick={reset} className="w-full">Try Again</Button>
    </div>
  );
}
