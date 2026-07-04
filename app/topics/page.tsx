import Link from "next/link";

import TopicGrid from "@/components/TopicGrid";
import { getTopicsWithCounts } from "@/lib/db/queries/topics";

export default async function TopicsPage() {
  const topics = await getTopicsWithCounts();

  return (
    <div className="py-12">
      <nav className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
        <Link
          href="/"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-700 dark:text-zinc-300">Topics</span>
      </nav>
      <h1 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
        All Topics
      </h1>
      <p className="text-base text-zinc-500 dark:text-zinc-400 mt-2">
        Select a topic to study or test your knowledge.
      </p>
      <TopicGrid topics={topics} />
    </div>
  );
}
