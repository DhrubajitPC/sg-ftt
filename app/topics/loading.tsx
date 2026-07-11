import SkeletonCard from "@/components/SkeletonCard";
import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_KEYS = Array.from({ length: 6 }, (_, i) => i);

export default function Loading() {
  return (
    <div className="py-8">
      <Skeleton className="h-5 w-32 mb-6" />
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-5 w-80 mt-2" />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {SKELETON_KEYS.map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}
