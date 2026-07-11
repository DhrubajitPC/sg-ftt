import { CheckCircle2, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getAttemptMistakes } from "@/lib/db/queries/attempts";
import { getTopicBySlug } from "@/lib/db/queries/topics";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ slug: string; attemptId: string }>;
}) {
  const { slug, attemptId } = await params;
  const id = Number.parseInt(attemptId, 10);
  if (Number.isNaN(id)) {
    notFound();
  }

  const [topic, mistakes] = await Promise.all([
    getTopicBySlug(slug),
    getAttemptMistakes(id),
  ]);

  if (!topic) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Topics", href: "/topics" },
          { label: topic.name, href: `/topics/${slug}` },
          { label: "Quiz", href: `/topics/${slug}/quiz` },
          { label: "Review" },
        ]}
      />
      <h1 className="text-3xl font-semibold text-zinc-950 mb-6">
        Mistake Review
      </h1>
      {mistakes.length === 0 ? (
        <div className="text-center py-12">
          <CheckCircle2
            aria-hidden="true"
            className="h-12 w-12 text-emerald-600 mx-auto mb-4"
          />
          <p className="text-lg text-zinc-500">
            No mistakes to review — every answer was correct.
          </p>
          <Link
            href={`/topics/${slug}/quiz`}
            className="mt-4 inline-block text-primary hover:underline"
          >
            Back to Quiz
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-6">
            {mistakes.map((m, i) => (
              <li
                key={`${m.questionStem.slice(0, 20)}-${i}`}
                className="rounded-lg border border-zinc-200 bg-white p-4"
              >
                <p className="font-medium text-zinc-950">{m.questionStem}</p>
                <div className="mt-3 space-y-1 text-sm">
                  <p className="flex items-center gap-2 text-red-700">
                    <X aria-hidden="true" className="h-4 w-4 shrink-0" /> Your
                    answer:{" "}
                    <span className="font-medium">{m.selectedText}</span>
                  </p>
                  <p className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    />{" "}
                    Correct answer:{" "}
                    <span className="font-medium">{m.correctText}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href={`/topics/${slug}/quiz`}
            className="mt-8 inline-block text-primary hover:underline"
          >
            ← Back to Quiz
          </Link>
        </>
      )}
    </div>
  );
}
