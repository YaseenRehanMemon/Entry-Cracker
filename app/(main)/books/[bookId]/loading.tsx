import SkeletonBlock from "@/components/ui/SkeletonBlock";

export default function BookLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SkeletonBlock className="h-4 w-40" />
        <SkeletonBlock className="h-10 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-24 rounded-lg" />
        ))}
      </div>

      <SkeletonBlock className="h-44 rounded-2xl" />

      <div className="space-y-3">
        <SkeletonBlock className="h-6 w-32" />
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-20 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
