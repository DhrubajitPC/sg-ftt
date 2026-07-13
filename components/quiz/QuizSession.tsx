"use client";

import { useSearchParams } from "next/navigation";
import { startTransition, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/content/types";
import { computeMistakes } from "@/lib/dexie/mistakes";
import { saveQuizAttempt } from "@/lib/dexie/repository";
import { resolveQuizLimit } from "@/lib/quiz/length";
import { calculateScore } from "@/lib/quiz/scoring";
import { MistakeReview } from "./MistakeReview";
import { QuestionCard } from "./QuestionCard";
import { ScoreSummary } from "./ScoreSummary";

type Answer = {
  questionSlug: string;
  selectedOptionId: number;
  selectedOptionLetter: string;
  isCorrect: boolean;
};
type QuizPhase = "answering" | "feedback" | "complete";

export function QuizSession({
  questions: allQuestions,
  topicSlug,
}: {
  questions: QuizQuestion[];
  topicSlug: string;
}) {
  // The quiz page prerenders the FULL topic question set (request-time
  // searchParams are unavailable at build under static export — RESEARCH.md
  // Pitfall 5). This client component reads `?length` itself and slices to
  // the quick-quiz default unless the full length was requested. The mock
  // exam page already passes exactly the questions to use, so it never
  // slices further here (its topicSlug is the literal string "exam", which
  // never matches a real topic route's `?length` param).
  const searchParams = useSearchParams();
  const questions = useMemo(() => {
    if (topicSlug === "exam") return allQuestions;
    const limit = resolveQuizLimit(
      searchParams.get("length") ?? undefined,
      allQuestions.length,
    );
    return allQuestions.slice(0, limit);
  }, [allQuestions, searchParams, topicSlug]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [phase, setPhase] = useState<QuizPhase>("answering");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [showReview, setShowReview] = useState(false);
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
      {
        questionSlug: q.slug,
        selectedOptionId: optionId,
        selectedOptionLetter: opt.letter,
        isCorrect: ok,
      },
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
        try {
          const result = await saveQuizAttempt({
            topicSlug: topicSlug === "exam" ? null : topicSlug,
            type: topicSlug === "exam" ? "mock" : "quiz",
            totalQuestions: questions.length,
            score,
            answers: answers.map((a) => ({
              questionSlug: a.questionSlug,
              selectedOptionLetter: a.selectedOptionLetter,
              isCorrect: a.isCorrect,
            })),
          });
          setAttemptId(result.attemptId);
        } catch (err) {
          setSaveError(
            err instanceof Error
              ? err.message
              : "Failed to save quiz attempt. Please try again.",
          );
          setPhase("feedback");
        }
        setSaving(false);
      });
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
      setPhase("answering");
    }
  }

  // Reset local quiz state only. Under static export there is no server to
  // re-deal a fresh question set via router.refresh() (RESEARCH.md Pitfall
  // 6 — next/cache's refresh() is unsupported); the component re-renders
  // from the same `questions` prop, which is an acceptable trade-off since
  // quiz variety already comes from the shuffle in lib/content/questions.ts
  // at page load.
  function restart() {
    setIdx(0);
    setSelected(null);
    setAnswers([]);
    setPhase("answering");
    setSaving(false);
    setSaveError(null);
    setAttemptId(null);
    setShowReview(false);
  }

  if (phase === "complete") {
    const { score } = calculateScore(answers);

    if (showReview) {
      return (
        <MistakeReview
          mistakes={computeMistakes(
            answers.map((a) => ({
              id: 0,
              attemptId: 0,
              questionSlug: a.questionSlug,
              selectedOptionLetter: a.selectedOptionLetter,
              isCorrect: a.isCorrect,
            })),
          )}
          backLabel={topicSlug === "exam" ? "Back to Exam" : "Back to Quiz"}
          onBack={() => setShowReview(false)}
        />
      );
    }

    return (
      <ScoreSummary
        score={score}
        total={questions.length}
        onTryAgain={restart}
        attemptId={attemptId}
        allCorrect={score === questions.length}
        examMode={topicSlug === "exam"}
        passThreshold={45}
        onReviewMistakes={() => setShowReview(true)}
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
