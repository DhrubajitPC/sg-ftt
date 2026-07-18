/**
 * lib/content/types.ts
 *
 * Domain types for the bundled static content layer. These mirror the
 * shapes the UI previously imported from lib/db/queries/* so consumers only
 * change import paths, not shapes.
 *
 * Identity note (RESEARCH.md open question A3, decided in 260713-fwe-PLAN.md):
 * content identity is the `slug` string already present in every seed
 * record. Numeric `id` fields below are deterministic synthetic indices
 * (assigned in lib/content/index.ts) used ONLY for React keys and in-question
 * option selection — never persisted to Dexie.
 */

/**
 * A single answer option for a quiz question.
 *
 * - `id`: synthetic 0-based index within the question's options array.
 * - `letter`: the option letter (e.g., "A", "B", "C").
 * - `text`: the option text / answer body.
 * - `isCorrect`: whether this option is the correct answer.
 */
export type QuizOption = {
  id: number;
  letter: string;
  text: string;
  isCorrect: boolean;
  /** A sign or diagram that is part of this answer choice. */
  imageRef: string | null;
};

/** A Singapore theory-test course supported by the learning experience. */
export type TheoryCourse = "ftt" | "btt";

/**
 * A quiz question with its answer options.
 *
 * - `id`: synthetic 0-based index in the merged, slug-sorted question array.
 * - `slug`: the stable content identity for this question.
 * - `stem`: the question stem / body text.
 * - `imageRef`: relative path into public/questions/, or null when absent.
 * - `options`: the set of answer options for this question (typically 3).
 */
export type QuizQuestion = {
  id: number;
  slug: string;
  stem: string;
  imageRef: string | null;
  options: QuizOption[];
};

/** An exam question — same shape as QuizQuestion (mock exam draws from the
 * shared question pool, same rendering needs). */
export type ExamQuestion = QuizQuestion;

/**
 * A topic enriched with the count of its flashcards and questions.
 */
export type TopicWithCounts = {
  id: number;
  slug: string;
  course: TheoryCourse;
  name: string;
  description: string | null;
  flashcardCount: number;
  questionCount: number;
};

/**
 * A flashcard enriched with the learner's latest review outcome.
 *
 * `lastKnown`/`lastReviewedAt` are review-derived fields kept for shape
 * compatibility with the old DB-backed type; the content layer always
 * returns them as null — the knowledge-priority ordering that consumed
 * these now happens client-side after a Dexie read.
 */
export type FlashcardSessionCard = {
  id: number;
  slug: string;
  front: string;
  back: string;
  lastKnown: boolean | null;
  lastReviewedAt: number | null;
};

/**
 * A flashcard rendered as a readable study note.
 */
export type FlashcardNote = {
  id: number;
  slug: string;
  front: string;
  back: string;
};

/**
 * A single resolved mistake for mistake-review UI — the question stem plus
 * the learner's selected answer text and the correct answer text.
 */
export type MistakeItem = {
  questionStem: string;
  selectedText: string;
  correctText: string;
};
