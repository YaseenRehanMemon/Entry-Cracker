import SkeletonBlock from "@/components/ui/SkeletonBlock";

export default function LibraryLoading() {
  return (
    <div className="space-y-8">
      {/* ── Header Skeleton ── */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <SkeletonBlock className="h-7 w-28" />
          <SkeletonBlock className="h-4 w-56" />
        </div>
        <SkeletonBlock className="h-9 w-36 rounded-lg shrink-0" />
      </div>

      {/* ── Continue Banner Skeleton ── */}
      <SkeletonBlock className="h-24 rounded-2xl" />

      {/* ── Tab Skeleton ── */}
      <div className="flex gap-6 border-b border-border-default pb-3">
        <div className="flex items-center gap-1.5">
          <SkeletonBlock className="h-4 w-12" />
          <SkeletonBlock className="h-3.5 w-5 rounded-full" />
        </div>
        <div className="flex items-center gap-1.5">
          <SkeletonBlock className="h-4 w-10" />
          <SkeletonBlock className="h-3.5 w-5 rounded-full" />
        </div>
      </div>

      {/* ── Section Header Skeleton ── */}
      <div className="flex items-center gap-3 mb-4">
        <SkeletonBlock className="h-5 w-36" />
        <SkeletonBlock className="h-5 w-14 rounded-full" />
        <div className="flex-1 h-px bg-border-default" />
      </div>

      {/* ── Card Grid Skeleton ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-border-default bg-surface-secondary p-4 space-y-3"
          >
            {/* Subject & badge row */}
            <div className="flex items-center gap-2 pl-2.5">
              <SkeletonBlock className="h-3 w-14" />
              <SkeletonBlock className="h-5 w-16 rounded-md" />
            </div>
            {/* Title */}
            <SkeletonBlock className="h-4 w-3/4 pl-2.5" />
            <SkeletonBlock className="h-4 w-1/2 pl-2.5" />
            {/* Meta */}
            <SkeletonBlock className="h-3 w-24 pl-2.5" />
          </div>
        ))}
      </div>
    </div>
  );
}
