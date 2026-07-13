import { BookOpen, HelpCircle, NotebookText } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { getTopicBySlug, getTopicsWithCounts } from "@/lib/content/topics";

export function generateStaticParams() {
  return getTopicsWithCounts().map((t) => ({ slug: t.slug }));
}

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);

  if (!topic) {
    notFound();
  }

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Topics", href: "/topics" },
          { label: topic.name },
        ]}
      />

      <h1 className="text-3xl font-semibold text-zinc-950 text-balance">
        {topic.name}
      </h1>

      {topic.description && (
        <p className="mt-4 max-w-prose text-base text-zinc-600">
          {topic.description}
        </p>
      )}

      <div className="mt-8 flex gap-6">
        <span className="inline-flex items-center gap-1.5 text-base text-zinc-700">
          <BookOpen aria-hidden="true" className="h-4 w-4" />
          {topic.flashcardCount}{" "}
          {topic.flashcardCount === 1 ? "flashcard" : "flashcards"}
        </span>
        <span className="inline-flex items-center gap-1.5 text-base text-zinc-700">
          <HelpCircle aria-hidden="true" className="h-4 w-4" />
          {topic.questionCount}{" "}
          {topic.questionCount === 1 ? "question" : "questions"}
        </span>
      </div>

      <div className="mt-8 flex gap-4">
        <Button
          variant="outline"
          render={<Link href={`/topics/${topic.slug}/flashcards`} />}
          nativeButton={false}
        >
          Study Flashcards
        </Button>
        <Button
          variant="outline"
          render={<Link href={`/topics/${topic.slug}/learn`} />}
          nativeButton={false}
        >
          <NotebookText aria-hidden="true" className="h-4 w-4" />
          Study notes
        </Button>
        <Button
          render={<Link href={`/topics/${topic.slug}/quiz`} />}
          nativeButton={false}
        >
          Take Quiz
        </Button>
        {topic.questionCount > 10 && (
          <Button
            variant="outline"
            render={<Link href={`/topics/${topic.slug}/quiz?length=full`} />}
            nativeButton={false}
          >
            Full quiz · all {topic.questionCount} questions
          </Button>
        )}
      </div>
    </div>
  );
}
