import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuizSession } from "@/components/quiz/QuizSession";
import { getQuizQuestionsByTopicSlug } from "@/lib/db/queries/questions";
import { getTopicBySlug } from "@/lib/db/queries/topics";
import { resolveQuizLimit } from "@/lib/quiz/length";

export default async function QuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const { length } = await searchParams;

  const topic = await getTopicBySlug(slug);

  if (!topic) {
    notFound();
  }

  const limit = resolveQuizLimit(length, topic.questionCount);
  const questions = await getQuizQuestionsByTopicSlug(slug, limit);

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Topics", href: "/topics" },
          { label: topic.name, href: `/topics/${slug}` },
          { label: "Quiz" },
        ]}
      />
      {questions.length === 0 ? (
        <div className="mt-16 text-center">
          <h2 className="text-xl font-semibold text-zinc-950">
            No Questions Yet
          </h2>
          <p className="mt-2 text-base text-zinc-500">
            This topic has no quiz questions available.
          </p>
          <Link
            href={`/topics/${slug}`}
            className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
          >
            Back to {topic.name}
          </Link>
        </div>
      ) : (
        <>
          <h1 className="mb-6 text-3xl font-semibold text-zinc-950 text-balance">
            {topic.name} Quiz
          </h1>
          <QuizSession questions={questions} topicSlug={slug} />
        </>
      )}
    </div>
  );
}
