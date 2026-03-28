"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";

interface StartFlpButtonProps {
  bookId: string;
  activeSessionId?: string | null;
}

export default function StartFlpButton({
  bookId,
  activeSessionId,
}: StartFlpButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    if (activeSessionId) {
      router.push(`/mock-tests/${bookId}/attempt/${activeSessionId}`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/flp/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });

      if (!response.ok) {
        throw new Error("Failed to start FLP");
      }

      const data = await response.json();
      router.push(`/mock-tests/${bookId}/attempt/${data.sessionId}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="lg" loading={loading} onClick={handleStart}>
      {activeSessionId ? "Resume Full Paper" : "Start Full Paper"}
    </Button>
  );
}
