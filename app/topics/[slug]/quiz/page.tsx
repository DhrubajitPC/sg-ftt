import Link from "next/link";
import { QuizSession } from "@/components/quiz/QuizSession";
import { getQuizQuestionsByTopicSlug } from "@/lib/db/queries/questions";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const questions = await getQuizQuestionsByTopicSlug(slug);
  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <h2 className="text-xl font-semibold text-zinc-950">
          No Questions Yet
        </h2>
        <p className="mt-2 text-base text-zinc-500">
          This topic has no quiz questions available.
        </p>
        <Link
          href={`/topics/${slug}`}
          className="mt-6 inline-block text-sm text-blue-600 hover:underline"
        >
          Back to Topic
        </Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6 text-sm text-zinc-500">
        <Link href="/" className="hover:text-zinc-700">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/topics" className="hover:text-zinc-700">
          Topics
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/topics/${slug}`} className="hover:text-zinc-700">
          {slug}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900">Quiz</span>
      </nav>
      <QuizSession questions={questions} topicSlug={slug} />
    </div>
  );
}
