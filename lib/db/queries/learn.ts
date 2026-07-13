/**
 * lib/db/queries/learn.ts
 *
 * Domain-level queries for the read-only topic-wise learn view
 * (`/topics/[slug]/learn`). Unlike the quiz path, this view shows the full,
 * deterministically-ordered content for a topic — every question and every
 * flashcard — so a learner can study everything in one scroll.
 *
 * Security (T-fbj-01 / ASVS V5): All slug parameters are bound via Drizzle
 * ORM eq() — never interpolated into SQL. Drizzle parameterises all queries.
 */

import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import type { QuizOption, QuizQuestion } from "@/lib/db/queries/questions";
import {
  flashcards,
  questionOptions,
  questions,
  topics,
} from "@/lib/db/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A flashcard rendered as a readable study note.
 *
 * - `id`: unique identifier for the flashcard.
 * - `front`: the note heading / prompt.
 * - `back`: the note body / answer.
 */
export type FlashcardNote = {
  id: number;
  front: string;
  back: string;
};

// ---------------------------------------------------------------------------
// getTopicQuestionReference
// ---------------------------------------------------------------------------

/**
 * Fetch the FULL question bank for a topic, in deterministic order (by
 * question id, then option letter) — no RANDOM(), no limit. This differs
 * from `getQuizQuestionsByTopicSlug`, which selects a random subset for a
 * quiz session; this reference view intentionally shows every question and
 * reveals the correct answer, since it is a study aid, not a graded attempt.
 *
 * @param topicSlug - The slug of the topic to fetch the question reference for.
 * @returns An array of QuizQuestion, each with its options, ordered by id.
 */
export async function getTopicQuestionReference(
  topicSlug: string,
): Promise<QuizQuestion[]> {
  const rows = await db
    .select({
      id: questions.id,
      stem: questions.stem,
      imageRef: questions.imageRef,
      optionId: questionOptions.id,
      letter: questionOptions.letter,
      text: questionOptions.text,
      isCorrect: questionOptions.isCorrect,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .where(eq(topics.slug, topicSlug))
    .orderBy(questions.id, questionOptions.letter);

  const questionMap = new Map<number, QuizQuestion>();

  for (const row of rows) {
    let question = questionMap.get(row.id);

    if (!question) {
      question = {
        id: row.id,
        stem: row.stem,
        imageRef: row.imageRef,
        options: [],
      };
      questionMap.set(row.id, question);
    }

    const option: QuizOption = {
      id: row.optionId,
      letter: row.letter,
      text: row.text,
      isCorrect: row.isCorrect,
    };
    question.options.push(option);
  }

  return Array.from(questionMap.values());
}

// ---------------------------------------------------------------------------
// getTopicFlashcardNotes
// ---------------------------------------------------------------------------

/**
 * Fetch the full flashcard list for a topic as readable study notes, ordered
 * by creation date. Does NOT reuse `getFlashcardSession` — that function
 * applies spaced-by-knowledge review ordering and joins flashcardReviews,
 * which is a session/progress concern out of scope for this read-only view.
 *
 * Returns an empty array for topics with no flashcards (questions-only
 * topics), which the learn page renders as a calm empty state.
 *
 * @param topicSlug - The slug of the topic to fetch flashcard notes for.
 * @returns An array of FlashcardNote, ordered by createdAt.
 */
export async function getTopicFlashcardNotes(
  topicSlug: string,
): Promise<FlashcardNote[]> {
  const rows = await db
    .select({
      id: flashcards.id,
      front: flashcards.front,
      back: flashcards.back,
    })
    .from(flashcards)
    .innerJoin(topics, eq(flashcards.topicId, topics.id))
    .where(eq(topics.slug, topicSlug))
    .orderBy(flashcards.createdAt);

  return rows;
}
