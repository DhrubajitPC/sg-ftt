import SkeletonCard from "@/components/SkeletonCard";

const SKELETON_KEYS = Array.from({ length: 6 }, (_, i) => i);

export default function Loading() {
  return (
    <div className="py-12">
      <div className="h-9 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-5 w-80 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800 mt-2" />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {SKELETON_KEYS.map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}
