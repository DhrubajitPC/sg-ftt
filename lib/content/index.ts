/**
 * lib/content/index.ts
 *
 * Barrel re-export for the bundled static content layer. Re-exports the
 * public accessor functions and types; keeps no implementation of its own
 * per the project's barrel-file convention (re-export, don't implement).
 */

export { BASE_PATH, questionImageSrc } from "@/lib/content/basePath";
export { getExamQuestions } from "@/lib/content/exam";
export {
  getFlashcardSession,
  getTopicFlashcardNotes,
} from "@/lib/content/flashcards";
export { getTopicQuestionReference } from "@/lib/content/learn";
// Note: lib/content/learn.ts also exports getTopicFlashcardNotes (re-exported
// from flashcards.ts internally) — the barrel exposes the single canonical
// export above to avoid a duplicate-export collision.
export { getQuizQuestionsByTopicSlug } from "@/lib/content/questions";
export { getTopicBySlug, getTopicsWithCounts } from "@/lib/content/topics";
export type {
  ExamQuestion,
  FlashcardNote,
  FlashcardSessionCard,
  MistakeItem,
  QuizOption,
  QuizQuestion,
  TheoryCourse,
  TopicWithCounts,
} from "@/lib/content/types";
