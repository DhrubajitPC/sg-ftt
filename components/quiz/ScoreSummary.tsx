/**
 * components/quiz/ScoreSummary.tsx
 *
 * End-of-quiz results display rendered by QuizSession after all questions
 * have been answered and the attempt has been saved.
 *
 * The icon and verdict follow the outcome: a green check for a completed
 * quiz or passed exam, a red X for a failed exam. Verdicts always pair
 * icon + text + color (never color alone).
 */

"use client";

import { CheckCircle2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export type ScoreSummaryProps = {
  score: number;
  total: number;
  onTryAgain: () => void;
  attemptId?: number | null;
  allCorrect?: boolean;
  examMode?: boolean;
  passThreshold?: number;
  onReviewMistakes?: () => void;
};

export function ScoreSummary({
  score,
  total,
  onTryAgain,
  attemptId,
  allCorrect,
  examMode = false,
  passThreshold = 45,
  onReviewMistakes,
}: ScoreSummaryProps) {
  const passed = score >= passThreshold;
  const failedExam = examMode && !passed;

  return (
    <div className="text-center mt-12">
      {failedExam ? (
        <XCircle
          aria-hidden="true"
          className="h-12 w-12 text-red-600 mx-auto mb-4"
        />
      ) : (
        <CheckCircle2
          aria-hidden="true"
          className="h-12 w-12 text-emerald-600 mx-auto mb-4"
        />
      )}

      <h2 className="text-xl font-semibold text-zinc-950">
        {examMode ? "Exam Complete" : "Quiz Complete"}
      </h2>

      {examMode && (
        <p
          className={`mt-2 text-lg font-semibold ${passed ? "text-emerald-600" : "text-red-600"}`}
        >
          {passed ? "Passed" : "Failed"}
        </p>
      )}
      <p className="text-base mt-2">
        <span className="text-zinc-500">You got </span>
        <span className="text-emerald-600 font-semibold">{score}</span>
        <span className="text-zinc-500"> out of </span>
        <span className="text-zinc-500">{total}</span>
        <span className="text-zinc-500"> correct.</span>
      </p>

      {allCorrect ? (
        <p className="mt-4 text-emerald-600 font-medium">
          Perfect score — all answers correct.
        </p>
      ) : attemptId && onReviewMistakes ? (
        <button
          type="button"
          onClick={onReviewMistakes}
          className="mt-4 inline-block text-primary hover:underline text-sm"
        >
          Review Mistakes →
        </button>
      ) : null}
      <div className="mt-8">
        <Button onClick={onTryAgain}>Try Again</Button>
      </div>
    </div>
  );
}
