/**
 * lib/dexie/db.ts
 *
 * Dexie (IndexedDB) schema for all user-state persistence — the client-only
 * replacement for the Postgres examAttempts/examAttemptAnswers/
 * flashcardReviews tables (RESEARCH.md "Recommended Architecture").
 *
 * Content identity is the `slug` string (RESEARCH.md open question A3,
 * decided in 260713-fwe-PLAN.md) — AttemptAnswer.questionSlug and
 * FlashcardReview.flashcardSlug key against the bundled content layer
 * (lib/content/*) rather than any numeric DB id.
 *
 * SSR / prerender safety (T-fwe-03): this module MUST NOT touch IndexedDB
 * at module top level — `new Dexie(...)` only registers metadata; it does
 * not open a connection until a query runs. This file is imported ONLY from
 * client components / effects (lib/dexie/repository.ts, useLiveQuery calls),
 * never from a server component.
 */

import Dexie, { type EntityTable } from "dexie";

/** A single completed quiz or mock exam session. */
export interface Attempt {
  /** Auto-increment primary key. */
  id?: number;
  /** "quiz" for a topic quiz, "mock" for the full mock exam. */
  type: "quiz" | "mock";
  /** Null for a mock exam spanning all topics. */
  topicSlug: string | null;
  score: number;
  totalQuestions: number;
  /** Date.now() at completion. */
  completedAt: number;
}

/** The learner's answer to a single question within an attempt. */
export interface AttemptAnswer {
  id?: number;
  /** Foreign key -> Attempt.id. */
  attemptId: number;
  /** Content identity — resolves against lib/content/* by slug. */
  questionSlug: string;
  /** Null when the question was skipped (no option selected). */
  selectedOptionLetter: string | null;
  isCorrect: boolean;
}

/** A single flashcard review event (known / unknown mark). */
export interface FlashcardReview {
  id?: number;
  /** Content identity — resolves against lib/content/* by slug. */
  flashcardSlug: string;
  isKnown: boolean;
  /** Date.now() at review time. */
  reviewedAt: number;
}

export const db = new Dexie("sgftt") as Dexie & {
  attempts: EntityTable<Attempt, "id">;
  attemptAnswers: EntityTable<AttemptAnswer, "id">;
  flashcardReviews: EntityTable<FlashcardReview, "id">;
};

// Index the fields queried/aggregated on. Never edit an existing version's
// schema in place — bump db.version(N) and add a new .stores({...}) instead.
db.version(1).stores({
  attempts: "++id, type, topicSlug, completedAt",
  attemptAnswers: "++id, attemptId, questionSlug, isCorrect",
  flashcardReviews: "++id, flashcardSlug, reviewedAt",
});
