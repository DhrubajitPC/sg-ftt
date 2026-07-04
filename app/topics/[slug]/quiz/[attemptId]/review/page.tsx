import { CheckCircle2, X } from "lucide-react";
import Link from "next/link";
import { getAttemptMistakes } from "@/lib/db/queries/attempts";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ slug: string; attemptId: string }>;
}) {
  const { slug, attemptId } = await params;
  const id = parseInt(attemptId, 10);
  if (isNaN(id))
    return <p className="text-center mt-12 text-zinc-500">Invalid attempt.</p>;
  const mistakes = await getAttemptMistakes(id);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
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
        <Link href={`/topics/${slug}/quiz`} className="hover:text-zinc-700">
          Quiz
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900">Review</span>
      </nav>
      <h1 className="text-2xl font-semibold text-zinc-950 mb-6">
        Mistake Review
      </h1>
      {mistakes.length === 0 ? (
        <div className="text-center py-12">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
          <p className="text-lg text-zinc-500">
            No mistakes to review. Great job!
          </p>
          <Link
            href={`/topics/${slug}/quiz`}
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            Back to Quiz
          </Link>
        </div>
      ) : (
        <ul className="space-y-6">
          {mistakes.map((m, i) => (
            <li
              key={`${m.questionStem.slice(0, 20)}-${i}`}
              className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm"
            >
              <p className="font-medium text-zinc-950">{m.questionStem}</p>
              <div className="mt-3 space-y-1 text-sm">
                <p className="flex items-center gap-2 text-red-600">
                  <X className="h-4 w-4" /> Your answer:{" "}
                  <span className="font-medium">{m.selectedText}</span>
                </p>
                <p className="flex items-center gap-2 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Correct answer:{" "}
                  <span className="font-medium">{m.correctText}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link
        href={`/topics/${slug}/quiz`}
        className="mt-8 inline-block text-blue-600 hover:underline"
      >
        ← Back to Quiz
      </Link>
    </div>
  );
}
