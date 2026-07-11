"use client";

import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { saveQuizAttempt } from "@/lib/actions/quiz";
import type { QuizQuestion } from "@/lib/db/queries/questions";
import { calculateScore } from "@/lib/quiz/scoring";
import { QuestionCard } from "./QuestionCard";
import { ScoreSummary } from "./ScoreSummary";

type Answer = {
  questionId: number;
  selectedOptionId: number;
  isCorrect: boolean;
};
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
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [phase, setPhase] = useState<QuizPhase>("answering");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const q = questions[idx];
  const isLast = idx >= questions.length - 1;

  function select(optionId: number) {
    if (phase !== "answering") return;
    const opt = q.options.find((o) => o.id === optionId);
    if (!opt) return;
    setSelected(optionId);
    const ok = opt.isCorrect;
    setAnswers((prev) => [
      ...prev,
      { questionId: q.id, selectedOptionId: optionId, isCorrect: ok },
    ]);
    setPhase("feedback");
  }

  async function next() {
    if (isLast) {
      setPhase("complete");
      setSaving(true);
      setSaveError(null);
      startTransition(async () => {
        const { score } = calculateScore(answers);
        const result = await saveQuizAttempt({
          topicSlug,
          totalQuestions: questions.length,
          score,
          answers,
        });
        if ("error" in result) {
          setSaveError(result.error);
          setPhase("feedback");
        } else {
          setAttemptId(result.attemptId);
        }
        setSaving(false);
      });
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
      setPhase("answering");
    }
  }

  // Reset local quiz state, then refresh so the server can deal a fresh
  // question set — router.refresh() alone preserves client state and would
  // leave the summary on screen.
  function restart() {
    setIdx(0);
    setSelected(null);
    setAnswers([]);
    setPhase("answering");
    setSaving(false);
    setSaveError(null);
    setAttemptId(null);
    router.refresh();
  }

  if (phase === "complete") {
    const { score } = calculateScore(answers);
    return (
      <ScoreSummary
        score={score}
        total={questions.length}
        onTryAgain={restart}
        attemptId={attemptId}
        allCorrect={score === questions.length}
        examMode={topicSlug === "exam"}
        passThreshold={45}
        reviewHref={
          topicSlug === "exam"
            ? `/exam/review/${attemptId}`
            : `/topics/${topicSlug}/quiz/${attemptId}/review`
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex justify-between text-sm text-zinc-500">
        <span>
          Question {idx + 1} of {questions.length}
        </span>
        <span>{answers.filter((a) => a.isCorrect).length} correct</span>
      </div>
      <QuestionCard
        stem={q.stem}
        imageRef={q.imageRef}
        options={q.options}
        selectedOptionId={selected}
        onSelect={select}
        disabled={phase === "feedback" || saving}
      />
      {saveError && (
        <p className="text-sm text-red-600" role="alert">
          Failed to save results. {saveError}
        </p>
      )}
      {phase === "feedback" && (
        <div className="flex justify-end">
          <Button onClick={next} disabled={saving}>
            {isLast ? "See Results" : "Next"}
          </Button>
        </div>
      )}
    </div>
  );
}
