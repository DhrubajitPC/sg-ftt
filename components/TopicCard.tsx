import { BookOpen, HelpCircle } from "lucide-react";
import Link from "next/link";

import type { TopicWithCounts } from "@/lib/db/queries/topics";

export default function TopicCard({ topic }: { topic: TopicWithCounts }) {
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className="block rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md hover:border-blue-300 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700"
    >
      <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50 line-clamp-2">
        {topic.name}
      </h2>
      {topic.description ? (
        <p className="text-base text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-3">
          {topic.description}
        </p>
      ) : (
        <div className="mt-2" />
      )}
      <div className="flex gap-4 mt-4">
        <span className="inline-flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
          <BookOpen className="h-3.5 w-3.5" />
          {topic.flashcardCount} flashcards
        </span>
        <span className="inline-flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
          <HelpCircle className="h-3.5 w-3.5" />
          {topic.questionCount} questions
        </span>
      </div>
    </Link>
  );
}
