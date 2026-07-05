/**
 * components/quiz/ScoreSummary.tsx
 *
 * End-of-quiz results display rendered by QuizSession after all questions
 * have been answered and the attempt has been saved.
 *
 * States: static — always shows "Quiz Complete" heading, score body, and
 * "Try Again" button.
 */

"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export type ScoreSummaryProps = {
  score: number;
  total: number;
  onTryAgain: () => void;
  attemptId?: number | null;
  allCorrect?: boolean;
  examMode?: boolean;
  passThreshold?: number;
  reviewHref?: string;
};

export function ScoreSummary({
  score,
  total,
  onTryAgain,
  attemptId,
  allCorrect,
  examMode = false,
  passThreshold = 45,
  reviewHref,
}: ScoreSummaryProps) {
  return (
    <div className="text-center mt-12">
      <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-4" />

      <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
        Quiz Complete
      </h2>

      {examMode && (
        <p
          className={`mt-2 text-lg font-bold ${score >= passThreshold ? "text-emerald-600" : "text-red-600"}`}
        >
          {score >= passThreshold ? "PASSED" : "FAILED"}
        </p>
      )}
      <p className="text-base mt-2">
        <span className="text-base text-zinc-500">You got </span>
        <span className="text-emerald-600 font-semibold">{score}</span>
        <span className="text-base text-zinc-500"> out of </span>
        <span className="text-zinc-500">{total}</span>
        <span className="text-base text-zinc-500"> correct.</span>
      </p>

      {allCorrect ? (
        <p className="mt-4 text-emerald-600 font-medium">
          Perfect score! All answers correct.
        </p>
      ) : attemptId ? (
        <Link
          href={reviewHref ?? `review`}
          className="mt-4 inline-block text-blue-600 hover:underline text-sm"
        >
          Review Mistakes →
        </Link>
      ) : null}
      <Button
        variant="default"
        className="bg-blue-600 text-white hover:bg-blue-700 mt-8"
        onClick={onTryAgain}
      >
        Try Again
      </Button>
    </div>
  );
}
