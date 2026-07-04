import type { TopicWithCounts } from "@/lib/db/queries/topics";

import TopicCard from "./TopicCard";

export default function TopicGrid({ topics }: { topics: TopicWithCounts[] }) {
  if (topics.length === 0) {
    return (
      <div className="mt-16 text-center">
        <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
          No topics yet
        </h2>
        <p className="text-base text-zinc-500 dark:text-zinc-400 mt-2">
          Topics are being prepared. Check back later to start studying.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {topics.map((topic) => (
        <TopicCard key={topic.id} topic={topic} />
      ))}
    </div>
  );
}
