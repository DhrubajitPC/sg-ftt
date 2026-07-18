import { BookOpen, HelpCircle } from "lucide-react";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TopicActions } from "@/components/topics/TopicActions";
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
          ...(topic.course === "btt"
            ? [
                { label: "Basic Theory Test", href: "/btt" },
                { label: "Practice papers", href: "/btt/topics" },
              ]
            : [{ label: "Topics", href: "/topics" }]),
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

      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
        {topic.flashcardCount > 0 && (
          <span className="inline-flex items-center gap-1.5 text-base text-zinc-700">
            <BookOpen aria-hidden="true" className="h-4 w-4" />
            {topic.flashcardCount}{" "}
            {topic.flashcardCount === 1 ? "flashcard" : "flashcards"}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 text-base text-zinc-700">
          <HelpCircle aria-hidden="true" className="h-4 w-4" />
          {topic.questionCount}{" "}
          {topic.questionCount === 1 ? "question" : "questions"}
        </span>
      </div>

      <TopicActions
        slug={topic.slug}
        questionCount={topic.questionCount}
        flashcardCount={topic.flashcardCount}
      />
    </div>
  );
}
