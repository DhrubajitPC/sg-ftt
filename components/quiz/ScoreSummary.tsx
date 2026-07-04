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

import { Button } from "@/components/ui/button";

export type ScoreSummaryProps = {
  score: number;
  total: number;
  onTryAgain: () => void;
};

export function ScoreSummary({ score, total, onTryAgain }: ScoreSummaryProps) {
  return (
    <div className="text-center mt-12">
      <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-4" />

      <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
        Quiz Complete
      </h2>

      <p className="text-base mt-2">
        <span className="text-base text-zinc-500">You got </span>
        <span className="text-emerald-600 font-semibold">{score}</span>
        <span className="text-base text-zinc-500"> out of </span>
        <span className="text-zinc-500">{total}</span>
        <span className="text-base text-zinc-500"> correct.</span>
      </p>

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
