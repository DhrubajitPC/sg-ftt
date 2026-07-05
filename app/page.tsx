import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-6">
      <h1 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50 text-center">
        Prepare for the Singapore Final Theory Test
      </h1>
      <p className="text-base text-zinc-600 dark:text-zinc-400 mt-3 max-w-lg text-center">
        Study flashcards and test your knowledge across all FTT topics.
      </p>
      <div className="mt-8 flex gap-4">
        <Button
          render={<Link href="/topics" />}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Browse Topics
        </Button>
        <Button
          render={<Link href="/exam" />}
          variant="outline"
          className="border-blue-600 text-blue-600 hover:bg-blue-50"
        >
          Mock Exam
        </Button>
      </div>
      <div className="mt-4">
        <Link
          href="/progress"
          className="text-sm text-blue-600 hover:underline"
        >
          View Your Progress →
        </Link>
      </div>
      <ul className="mt-12 text-sm text-zinc-500 dark:text-zinc-400 space-y-2 text-center">
        <li>Topic-wise learning — study one subject at a time</li>
        <li>Interactive flashcards — review key concepts</li>
        <li>Practice quizzes — test your knowledge</li>
      </ul>
    </div>
  );
}
