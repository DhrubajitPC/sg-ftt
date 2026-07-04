/**
 * lib/actions/quiz.ts
 *
 * Server Action for quiz attempt persistence.
 *
 * Threat model:
 *   T-05-01 — selectedOptionId is accepted from the client but the data comes
 *             from QuizSession which only has valid option IDs from its initial
 *             data. No auth in V1 means no external injection vector.
 *   T-04-03 — The server-only guard on lib/db/client.ts prevents this module's
 *             DB credentials from being bundled on the client.
 *
 * Pitfall 5 (RESEARCH.md): This action NEVER throws — it always returns
 * { success: true, attemptId } or { error: string }. Throwing would replace
 * the single-roundtrip RSC response with an error boundary in Next.js 16.
 */
"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/lib/db/client";
import { examAttemptAnswers, examAttempts, topics } from "@/lib/db/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Input for a single answer within a quiz attempt.
 *
 * - `questionId`: the ID of the question answered.
 * - `selectedOptionId`: the ID of the option the learner selected.
 * - `isCorrect`: whether the selected option is the correct answer.
 */
export type SaveQuizAttemptAnswer = {
  questionId: number;
  selectedOptionId: number;
  isCorrect: boolean;
};

/**
 * Input for saving a quiz attempt.
 *
 * - `topicSlug`: the slug identifying the quiz topic.
 * - `score`: the raw count of correct answers.
 * - `totalQuestions`: the total number of questions in the quiz.
 * - `answers`: array of per-question answer data.
 */
export type SaveQuizAttemptInput = {
  topicSlug: string;
  score: number;
  totalQuestions: number;
  answers: SaveQuizAttemptAnswer[];
};

/**
 * Result of a saveQuizAttempt call.
 *
 * - `{ success: true, attemptId: number }` on success.
 * - `{ error: string }` on failure (never thrown).
 */
export type SaveQuizAttemptResult =
  | { success: true; attemptId: number }
  | { error: string };

// ---------------------------------------------------------------------------
// saveQuizAttempt
// ---------------------------------------------------------------------------

/**
 * Save a completed quiz attempt, including per-question answers.
 *
 * Resolves the topic by slug, creates an examAttempt row, then batch-inserts
 * the per-question answer rows. Calls refresh() so the current page's RSC
 * payload is re-rendered in the same roundtrip.
 *
 * This function never throws — it always returns a structured result.
 *
 * @param input - The quiz attempt data to persist.
 * @returns `{ success: true, attemptId }` on success, or `{ error: string }`
 *          on failure.
 */
export async function saveQuizAttempt(
  input: SaveQuizAttemptInput,
): Promise<SaveQuizAttemptResult> {
  try {
    // Step 1: Resolve topicId from slug.
    const topicRows = await db
      .select({ id: topics.id })
      .from(topics)
      .where(eq(topics.slug, input.topicSlug))
      .limit(1);

    if (topicRows.length === 0) {
      return { error: "Topic not found" };
    }

    const topicId = topicRows[0].id;

    // Step 2: Insert the exam attempt row and get its ID.
    const [attempt] = await db
      .insert(examAttempts)
      .values({
        type: "quiz",
        topicId,
        score: input.score,
        totalQuestions: input.totalQuestions,
        completedAt: new Date(),
      })
      .returning({ id: examAttempts.id });

    // Step 3: Build and batch-insert per-question answer rows.
    const answerValues = input.answers.map((a) => ({
      examAttemptId: attempt.id,
      questionId: a.questionId,
      selectedOptionId: a.selectedOptionId,
      isCorrect: a.isCorrect,
    }));

    await db.insert(examAttemptAnswers).values(answerValues);

    // Step 4: Trigger RSC re-render so the current page reflects the new data.
    refresh();

    return { success: true, attemptId: attempt.id };
  } catch (err) {
    console.error("Failed to save quiz attempt:", {
      topicSlug: input.topicSlug,
      score: input.score,
      error: err instanceof Error ? err.message : String(err),
    });

    return {
      error: "Failed to save quiz attempt. Please try again.",
    };
  }
}
