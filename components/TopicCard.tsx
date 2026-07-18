import { BookOpen, HelpCircle } from "lucide-react";
import Link from "next/link";

import type { TopicWithCounts } from "@/lib/content/types";

export default function TopicCard({ topic }: { topic: TopicWithCounts }) {
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className="block rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition-[box-shadow,border-color] hover:shadow-md hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <h2 className="text-xl font-semibold text-zinc-950 line-clamp-2">
        {topic.name}
      </h2>
      {topic.description ? (
        <p className="text-base text-zinc-600 mt-2 line-clamp-3">
          {topic.description}
        </p>
      ) : (
        <div className="mt-2" />
      )}
      <div className="flex gap-4 mt-4">
        {topic.flashcardCount > 0 && (
          <span className="inline-flex items-center gap-1 text-sm text-zinc-500">
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
            {topic.flashcardCount}{" "}
            {topic.flashcardCount === 1 ? "flashcard" : "flashcards"}
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-sm text-zinc-500">
          <HelpCircle aria-hidden="true" className="h-3.5 w-3.5" />
          {topic.questionCount}{" "}
          {topic.questionCount === 1 ? "question" : "questions"}
        </span>
      </div>
    </Link>
  );
}
