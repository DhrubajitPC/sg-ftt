import { BookOpen, HelpCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getTopicBySlug } from "@/lib/db/queries/topics";

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);

  if (!topic) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <nav className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          href="/"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Home
        </Link>
        {" / "}
        <Link
          href="/topics"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Topics
        </Link>
        {" / "}
        <span className="text-zinc-700 dark:text-zinc-300">{topic.name}</span>
      </nav>

      <h1 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
        {topic.name}
      </h1>

      {topic.description && (
        <p className="mt-4 max-w-prose text-base text-zinc-600 dark:text-zinc-400">
          {topic.description}
        </p>
      )}

      <div className="mt-8 flex gap-6">
        <span className="inline-flex items-center gap-1.5 text-base text-zinc-700 dark:text-zinc-300">
          <BookOpen className="h-4 w-4" />
          {topic.flashcardCount} Flashcards
        </span>
        <span className="inline-flex items-center gap-1.5 text-base text-zinc-700 dark:text-zinc-300">
          <HelpCircle className="h-4 w-4" />
          {topic.questionCount} Questions
        </span>
      </div>

      <div className="mt-8 flex gap-4">
        <Button
          variant="outline"
          render={<Link href={`/topics/${topic.slug}/flashcards`} />}
        >
          Study Flashcards
        </Button>
        <Button
          variant="default"
          render={<Link href={`/topics/${topic.slug}/quiz`} />}
        >
          Take Quiz
        </Button>
      </div>
    </div>
  );
}
