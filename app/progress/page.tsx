"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { db } from "@/lib/dexie/db";
import { computeProgressStats } from "@/lib/dexie/progress";

/**
 * Accuracy color encodes the verdict tier: strong topics in Go Green,
 * weak topics (<40%) in Stop Red, everything else stays ink. The number
 * itself always carries the information; color is reinforcement only.
 */
function accuracyColor(accuracy: number): string {
  if (accuracy >= 70) return "text-emerald-600";
  if (accuracy < 40) return "text-red-600";
  return "text-zinc-950";
}

export default function ProgressPage() {
  // useLiveQuery is effect-based and returns undefined on first render /
  // during static prerender (T-fwe-03 — Dexie/IndexedDB does not exist on
  // the server). The empty-state branch below already tolerates a zero
  // totalQuestions count, so an undefined answers array (treated as []) is
  // a safe first paint.
  const answers = useLiveQuery(() => db.attemptAnswers.toArray());
  const stats = computeProgressStats(answers ?? []);

  return (
    <div className="mx-auto max-w-3xl py-8">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Progress" }]}
      />
      <h1 className="text-3xl font-semibold text-zinc-950 mb-6">
        Your Progress
      </h1>
      <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center">
          <p className="text-2xl font-semibold text-zinc-950">
            {stats.totalQuestions}
          </p>
          <p className="text-sm text-zinc-500">Questions Answered</p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center">
          <p className="text-2xl font-semibold text-emerald-600">
            {stats.totalCorrect}
          </p>
          <p className="text-sm text-zinc-500">Correct</p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center">
          <p className="text-2xl font-semibold text-zinc-950">
            {stats.totalQuestions > 0
              ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
              : 0}
            %
          </p>
          <p className="text-sm text-zinc-500">Overall Accuracy</p>
        </div>
      </div>
      <h2 className="text-xl font-semibold text-zinc-950 mb-4">
        Topics by Accuracy
      </h2>
      {stats.topicStats.length === 0 ? (
        <div className="mt-8 text-center">
          <p className="text-base text-zinc-500">
            No quiz data yet. Take a topic quiz to see your progress here.
          </p>
          <Link
            href="/topics"
            className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
          >
            Browse Topics
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {stats.topicStats.map((t) => (
            <Link
              key={t.slug}
              href={`/topics/${t.slug}`}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <div>
                <p className="font-medium text-zinc-950">{t.name}</p>
                <p className="text-sm text-zinc-500">
                  {t.correct}/{t.total} correct
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`text-lg font-semibold ${accuracyColor(t.accuracy)}`}
                >
                  {t.accuracy}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
