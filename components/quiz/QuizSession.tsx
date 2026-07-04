"use client";

import { useRouter } from "next/navigation";
import { startTransition, useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { saveQuizAttempt } from "@/lib/actions/quiz";
import type { QuizQuestion } from "@/lib/db/queries/questions";
import { QuestionCard } from "./QuestionCard";
import { ScoreSummary } from "./ScoreSummary";

type QuizPhase = "answering" | "feedback" | "complete";

export function QuizSession({
  questions,
  topicSlug,
}: {
  questions: QuizQuestion[];
  topicSlug: string;
}) {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(
    null,
  );
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<QuizPhase>("answering");
  const [saving, setSaving] = useState(false);
  const q = questions[idx];
  const isLast = idx >= questions.length - 1;

  function select(optionId: number) {
    if (phase !== "answering") return;
    const opt = q.options.find((o) => o.id === optionId);
    if (!opt) return;
    setSelected(optionId);
    const ok = opt.isCorrect;
    setFeedback(ok ? "correct" : "incorrect");
    if (ok) setScore((s) => s + 1);
    setPhase("feedback");
  }

  async function next() {
    if (isLast) {
      setPhase("complete");
      setSaving(true);
      startTransition(async () => {
        await saveQuizAttempt({
          topicSlug,
          totalQuestions: questions.length,
          score,
          answers: [],
        });
        setSaving(false);
      });
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
      setFeedback(null);
      setPhase("answering");
    }
  }

  if (phase === "complete") {
    return (
      <ScoreSummary
        score={score}
        total={questions.length}
        onTryAgain={() => router.refresh()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex justify-between text-sm text-zinc-500">
        <span>
          Question {idx + 1} of {questions.length}
        </span>
        <span>{score} correct</span>
      </div>
      <QuestionCard
        stem={q.stem}
        options={q.options}
        selectedOptionId={selected}
        onSelect={select}
        disabled={phase === "feedback" || saving}
      />
      {phase === "feedback" && (
        <div className="flex justify-end">
          <Button
            onClick={next}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isLast ? "See Results" : "Next"}
          </Button>
        </div>
      )}
    </div>
  );
}
