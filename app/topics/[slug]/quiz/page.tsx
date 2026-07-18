import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuizSession } from "@/components/quiz/QuizSession";
import { getQuizQuestionsByTopicSlug } from "@/lib/content/questions";
import { getTopicBySlug, getTopicsWithCounts } from "@/lib/content/topics";

export function generateStaticParams() {
  return getTopicsWithCounts().map((t) => ({ slug: t.slug }));
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const topic = getTopicBySlug(slug);

  if (!topic) {
    notFound();
  }

  // Request-time `?length=full` search params are unavailable at build under
  // static export (RESEARCH.md Pitfall 5). Prerender the FULL topic question
  // set here; QuizSession reads `?length` client-side (useSearchParams) and
  // slices to the quick-quiz default there.
  const questions = getQuizQuestionsByTopicSlug(slug, topic.questionCount);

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
          {/* useSearchParams (inside QuizSession) requires a Suspense
              boundary under static export — see next docs/use-search-params
              "Missing Suspense boundary with useSearchParams" build error. */}
          <Suspense fallback={null}>
            <QuizSession questions={questions} topicSlug={slug} />
          </Suspense>
        </>
      )}
    </div>
  );
}
