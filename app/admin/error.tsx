"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";

export default function AdminError({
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
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-14 h-14 rounded-md bg-error-bg flex items-center justify-center mb-4">
        <AlertTriangle className="h-7 w-7 text-error" />
      </div>
      <h2 className="text-h2 text-text-primary mb-1">Admin panel error</h2>
      <p className="text-body text-text-secondary mb-5 max-w-sm">
        Something went wrong loading this admin page.
      </p>
      <div className="flex gap-2">
        <Button onClick={reset}>Try Again</Button>
        <Button variant="secondary" onClick={() => (window.location.href = "/admin")}>
          Back to Admin
        </Button>
      </div>
    </div>
  );
}
