import SkeletonBlock from "@/components/ui/SkeletonBlock";

export default function AnalyticsLoading() {
  return (
    <div className="space-y-6">
      <SkeletonBlock className="h-8 w-32" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-16 rounded-md" />
        ))}
      </div>
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <SkeletonBlock className="h-5 w-44" />
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-6 rounded-md" />
          ))}
          <SkeletonBlock className="h-3 w-full mt-4" />
        </div>
        <div className="col-span-12 lg:col-span-4 space-y-3">
          <SkeletonBlock className="h-24 rounded-md" />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-8 rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}
