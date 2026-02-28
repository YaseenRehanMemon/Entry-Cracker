import SkeletonBlock from "@/components/ui/SkeletonBlock";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="h-4 w-44" />
      </div>

      {/* Stat bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-16 rounded-md" />
        ))}
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-2">
          <SkeletonBlock className="h-5 w-40 mb-3" />
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-14 rounded-md" />
          ))}
        </div>
        <div className="col-span-12 lg:col-span-4 space-y-3">
          <SkeletonBlock className="h-5 w-28 mb-3" />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-8 rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}
