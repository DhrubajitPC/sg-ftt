/**
 * components/quiz/MistakeReview.tsx
 *
 * Inline mistake-review UI rendered by QuizSession after a quiz/exam
 * completes — replaces the two deleted `[attemptId]` review routes
 * (RESEARCH.md Pitfall 1, option b: inline review, lowest churn, no
 * IndexedDB read latency since QuizSession already holds the answers in
 * client state). The JSX/styling below is ported verbatim from the deleted
 * review pages so the visual result is unchanged.
 */

"use client";

import { CheckCircle2, X } from "lucide-react";

import type { MistakeItem } from "@/lib/content/types";

export type MistakeReviewProps = {
  mistakes: MistakeItem[];
  onBack: () => void;
  backLabel?: string;
};

export function MistakeReview({
  mistakes,
  onBack,
  backLabel = "Back to Quiz",
}: MistakeReviewProps) {
  return (
    <div className="mx-auto max-w-2xl py-8">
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
          <button
            type="button"
            onClick={onBack}
            className="mt-4 inline-block text-primary hover:underline"
          >
            {backLabel}
          </button>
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
          <button
            type="button"
            onClick={onBack}
            className="mt-8 inline-block text-primary hover:underline"
          >
            ← {backLabel}
          </button>
        </>
      )}
    </div>
  );
}
