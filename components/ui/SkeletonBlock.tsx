import { cn } from "@/lib/utils";

interface SkeletonBlockProps {
  className?: string;
}

export default function SkeletonBlock({ className }: SkeletonBlockProps) {
  return (
    <div
      className={cn(
        "rounded-md animate-shimmer",
        className
      )}
    />
  );
}
