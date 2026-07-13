/**
 * lib/dexie/repository.ts
 *
 * Client-only persistence for user state — the Dexie replacement for
 * lib/actions/quiz.ts and lib/actions/flashcards.ts. No "use server", no
 * next/cache refresh(): these are plain async functions called from client
 * component effects/handlers, and the caller (QuizSession / FlashcardSession)
 * already re-renders from local state after the write resolves.
 */

import { db } from "@/lib/dexie/db";

export type SaveQuizAttemptAnswerInput = {
  questionSlug: string;
  selectedOptionLetter: string | null;
  isCorrect: boolean;
};

export type SaveQuizAttemptInput = {
  topicSlug: string | null;
  type?: "quiz" | "mock";
  score: number;
  totalQuestions: number;
  answers: SaveQuizAttemptAnswerInput[];
};

/**
 * Persist a completed quiz attempt, including per-question answers, inside
 * a single Dexie transaction over both tables.
 */
export async function saveQuizAttempt(
  input: SaveQuizAttemptInput,
): Promise<{ attemptId: number }> {
  return db.transaction("rw", db.attempts, db.attemptAnswers, async () => {
    // Dexie's EntityTable infers add()'s return type from the (optional)
    // PK field type, so TS sees `number | undefined` even though Dexie
    // always resolves with a concrete auto-increment id on success.
    const attemptId = (await db.attempts.add({
      type: input.type ?? "quiz",
      topicSlug: input.topicSlug,
      score: input.score,
      totalQuestions: input.totalQuestions,
      completedAt: Date.now(),
    })) as number;

    await db.attemptAnswers.bulkAdd(
      input.answers.map((a) => ({
        attemptId,
        questionSlug: a.questionSlug,
        selectedOptionLetter: a.selectedOptionLetter,
        isCorrect: a.isCorrect,
      })),
    );

    return { attemptId };
  });
}

/** Persist a flashcard review mark (known / unknown). */
export async function saveFlashcardMark(
  flashcardSlug: string,
  isKnown: boolean,
): Promise<void> {
  await db.flashcardReviews.add({
    flashcardSlug,
    isKnown,
    reviewedAt: Date.now(),
  });
}
