import SkeletonBlock from "@/components/ui/SkeletonBlock";

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <SkeletonBlock className="h-8 w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-16 rounded-md" />
        ))}
      </div>
      <div className="space-y-2">
        <SkeletonBlock className="h-5 w-40 mb-3" />
        <SkeletonBlock className="h-10 rounded-t-md" />
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-12" />
        ))}
      </div>
    </div>
  );
}
