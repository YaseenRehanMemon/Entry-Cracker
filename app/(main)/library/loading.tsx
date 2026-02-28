import SkeletonBlock from "@/components/ui/SkeletonBlock";

export default function LibraryLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <SkeletonBlock className="h-8 w-24" />
        <SkeletonBlock className="h-4 w-40" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-48 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
