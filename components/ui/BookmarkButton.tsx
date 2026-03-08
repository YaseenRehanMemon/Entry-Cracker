"use client";

import { useState, useEffect } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import Button from "./Button";

interface BookmarkButtonProps {
  questionId: string;
  size?: "sm" | "md" | "lg";
  variant?: "ghost" | "primary" | "secondary";
  showLabel?: boolean;
}

export default function BookmarkButton({
  questionId,
  size = "md",
  variant = "ghost",
  showLabel = false,
}: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkBookmark();
  }, [questionId]);

  const checkBookmark = async () => {
    try {
      const res = await fetch(`/api/bookmarks/${questionId}`);
      if (res.ok) {
        const data = await res.json();
        setIsBookmarked(!!data.bookmark);
      }
    } catch (error) {
      console.error("Failed to check bookmark:", error);
    }
  };

  const toggleBookmark = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    
    // Optimistic update
    const previousState = isBookmarked;
    setIsBookmarked(!previousState);

    try {
      const res = await fetch(`/api/bookmarks/${questionId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        // Revert if failed
        setIsBookmarked(previousState);
      } else {
        const data = await res.json();
        setIsBookmarked(!!data.bookmark);
      }
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
      setIsBookmarked(previousState);
    }
  };

  return (
    <Button
      type="button"
      variant={isBookmarked ? "primary" : variant}
      size={size}
      onClick={toggleBookmark}
      loading={isLoading}
      className={cn(
        isBookmarked && "bg-amber-500 hover:bg-amber-600 text-white",
        variant === "ghost" && !isBookmarked && "text-text-secondary hover:text-amber-500"
      )}
      aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
    >
      {isBookmarked ? (
        <BookmarkCheck className="h-4 w-4" />
      ) : (
        <Bookmark className="h-4 w-4" />
      )}
      {showLabel && (
        <span className="hidden sm:inline">
          {isBookmarked ? "Bookmarked" : "Bookmark"}
        </span>
      )}
    </Button>
  );
}
