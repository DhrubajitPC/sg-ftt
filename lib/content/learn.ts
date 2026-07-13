/**
 * lib/content/learn.ts
 *
 * Bundled-content replacement for lib/db/queries/learn.ts — the read-only
 * topic-wise learn view. Reuses the same content arrays as questions.ts /
 * flashcards.ts; does not re-implement merging.
 */

import { allQuestions, questionsForTopic } from "@/lib/content/_seed";
import { getTopicFlashcardNotes as getFlashcardNotesForTopic } from "@/lib/content/flashcards";
import type { FlashcardNote, QuizQuestion } from "@/lib/content/types";

/**
 * Fetch the FULL question bank for a topic, in deterministic (slug) order —
 * no shuffling, no limit. This is a study reference that reveals every
 * question and its correct answer, unlike the randomized quiz selection.
 */
export function getTopicQuestionReference(topicSlug: string): QuizQuestion[] {
  const bySlug = new Map(allQuestions().map((q) => [q.slug, q]));
  return questionsForTopic(topicSlug)
    .map((seedQuestion) => bySlug.get(seedQuestion.slug))
    .filter((q): q is QuizQuestion => q !== undefined);
}

/** Fetch the full flashcard list for a topic as readable study notes. */
export function getTopicFlashcardNotes(topicSlug: string): FlashcardNote[] {
  return getFlashcardNotesForTopic(topicSlug);
}
