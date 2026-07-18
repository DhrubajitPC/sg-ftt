/**
 * lib/content/_seed.ts
 *
 * Bundled static content — the single source of truth for topics,
 * questions, and flashcards at build time. Every content/seed/*.json file
 * is imported statically (so the bundler can inline it at build) and merged
 * into three flat arrays. This module runs at build/module-eval; it is pure
 * data, safe to import from a server component.
 *
 * Synthetic ids (RESEARCH.md open question A3, decided in
 * 260713-fwe-PLAN.md): question/topic/flashcard `id` = 0-based index in the
 * merged, slug-sorted array. Option `id` = 0-based index within that
 * question's options array. These ids exist ONLY for React keys / in-question
 * option selection — content identity everywhere else is the `slug` string.
 * Sorting by slug before indexing keeps ids stable across builds.
 */

import type {
  FlashcardNote,
  FlashcardSessionCard,
  QuizOption,
  QuizQuestion,
  TheoryCourse,
  TopicWithCounts,
} from "@/lib/content/types";

// Raw seed JSON shapes (as authored in content/seed/*.json).
type SeedOption = {
  letter: string;
  text: string;
  isCorrect: boolean;
  imageRef?: string;
};

type SeedQuestion = {
  slug: string;
  topicSlug: string;
  stem: string;
  imageRef?: string;
  options: SeedOption[];
};

type SeedFlashcard = {
  slug: string;
  topicSlug: string;
  front: string;
  back: string;
};

type SeedTopic = {
  slug: string;
  course?: TheoryCourse;
  name: string;
  description?: string;
};

type SeedFile = {
  topics: SeedTopic[];
  flashcards: SeedFlashcard[];
  questions: SeedQuestion[];
};

import bttQuestionsSeed from "@/content/seed/btt-questions.json";
import bttTopicsSeed from "@/content/seed/btt-topics.json";
// Explicit static import list — required so bundlers can inline the JSON
// at build time (dynamic fs reads are unavailable in a static export).
import flashcardsSeed from "@/content/seed/flashcards.json";
import questionsTest1Seed from "@/content/seed/questions-test1.json";
import questionsTest2Seed from "@/content/seed/questions-test2.json";
import questionsTest3Seed from "@/content/seed/questions-test3.json";
import questionsTest4Seed from "@/content/seed/questions-test4.json";
import questionsTest5Seed from "@/content/seed/questions-test5.json";
import questionsTest6Seed from "@/content/seed/questions-test6.json";
import questionsTest7Seed from "@/content/seed/questions-test7.json";
import questionsTest8Seed from "@/content/seed/questions-test8.json";
import questionsTest9Seed from "@/content/seed/questions-test9.json";
import questionsTest10Seed from "@/content/seed/questions-test10.json";
import topicsSeed from "@/content/seed/topics.json";

const SEED_FILES: SeedFile[] = [
  topicsSeed as SeedFile,
  flashcardsSeed as SeedFile,
  bttTopicsSeed as SeedFile,
  bttQuestionsSeed as SeedFile,
  questionsTest1Seed as SeedFile,
  questionsTest2Seed as SeedFile,
  questionsTest3Seed as SeedFile,
  questionsTest4Seed as SeedFile,
  questionsTest5Seed as SeedFile,
  questionsTest6Seed as SeedFile,
  questionsTest7Seed as SeedFile,
  questionsTest8Seed as SeedFile,
  questionsTest9Seed as SeedFile,
  questionsTest10Seed as SeedFile,
];

// ---------------------------------------------------------------------------
// Merge + assign deterministic synthetic ids
// ---------------------------------------------------------------------------

const mergedTopics: SeedTopic[] = [];
const mergedFlashcards: SeedFlashcard[] = [];
const mergedQuestions: SeedQuestion[] = [];

for (const file of SEED_FILES) {
  mergedTopics.push(...file.topics);
  mergedFlashcards.push(...file.flashcards);
  mergedQuestions.push(...file.questions);
}

// Topics: preserve seed topics.json order (display parity with prior DB
// insertion order) — do NOT slug-sort these.
const ALL_TOPICS: TopicWithCounts[] = mergedTopics.map((t, index) => ({
  id: index,
  slug: t.slug,
  course: t.course ?? "ftt",
  name: t.name,
  description: t.description ?? null,
  flashcardCount: mergedFlashcards.filter((f) => f.topicSlug === t.slug).length,
  questionCount: mergedQuestions.filter((q) => q.topicSlug === t.slug).length,
}));

// Questions + flashcards: sort by slug before indexing so synthetic ids are
// stable across builds regardless of seed-file iteration order.
const sortedQuestions = [...mergedQuestions].sort((a, b) =>
  a.slug.localeCompare(b.slug),
);
const sortedFlashcards = [...mergedFlashcards].sort((a, b) =>
  a.slug.localeCompare(b.slug),
);

function toQuizQuestion(q: SeedQuestion, id: number): QuizQuestion {
  const options: QuizOption[] = q.options.map((o, optionIndex) => ({
    id: optionIndex,
    letter: o.letter,
    text: o.text,
    isCorrect: o.isCorrect,
    imageRef: o.imageRef ?? null,
  }));

  return {
    id,
    slug: q.slug,
    stem: q.stem,
    imageRef: q.imageRef ?? null,
    options,
  };
}

const ALL_QUESTIONS: QuizQuestion[] = sortedQuestions.map((q, index) =>
  toQuizQuestion(q, index),
);

const ALL_FLASHCARDS: FlashcardSessionCard[] = sortedFlashcards.map(
  (f, index) => ({
    id: index,
    slug: f.slug,
    front: f.front,
    back: f.back,
    lastKnown: null,
    lastReviewedAt: null,
  }),
);

// ---------------------------------------------------------------------------
// Internal lookups shared by accessor modules
// ---------------------------------------------------------------------------

/** All topics, in seed order, each enriched with flashcard/question counts. */
export function allTopics(): TopicWithCounts[] {
  return ALL_TOPICS;
}

/** All questions, slug-sorted, with synthetic ids. */
export function allQuestions(): QuizQuestion[] {
  return ALL_QUESTIONS;
}

/** All flashcards, slug-sorted, with synthetic ids. */
export function allFlashcards(): FlashcardSessionCard[] {
  return ALL_FLASHCARDS;
}

/** Find a question by its content-identity slug. */
export function findQuestionBySlug(slug: string): QuizQuestion | undefined {
  return ALL_QUESTIONS.find((q) => q.slug === slug);
}

/** Find a flashcard by its content-identity slug, returned as a note shape. */
export function findFlashcardNoteBySlug(
  slug: string,
): FlashcardNote | undefined {
  const card = ALL_FLASHCARDS.find((f) => f.slug === slug);
  if (!card) return undefined;
  return { id: card.id, slug: card.slug, front: card.front, back: card.back };
}

/** Map from question slug -> its topicSlug (for progress aggregation). */
export function questionTopicSlug(slug: string): string | undefined {
  return sortedQuestions.find((q) => q.slug === slug)?.topicSlug;
}

/** Determine the course that owns a topic. */
export function topicCourse(topicSlug: string): TheoryCourse | undefined {
  return (
    mergedTopics.find((topic) => topic.slug === topicSlug)?.course ??
    (mergedTopics.some((topic) => topic.slug === topicSlug) ? "ftt" : undefined)
  );
}

/** Return the question pool for one theory-test course. */
export function questionsForCourse(course: TheoryCourse): SeedQuestion[] {
  return sortedQuestions.filter(
    (question) => topicCourse(question.topicSlug) === course,
  );
}

// Internal — used by topics.ts/questions.ts/flashcards.ts/learn.ts/exam.ts to
// filter by topicSlug without re-implementing the merge.
export function questionsForTopic(topicSlug: string): SeedQuestion[] {
  return sortedQuestions.filter((q) => q.topicSlug === topicSlug);
}

export function flashcardsForTopic(topicSlug: string): SeedFlashcard[] {
  return sortedFlashcards.filter((f) => f.topicSlug === topicSlug);
}

export { toQuizQuestion };
export type { SeedFlashcard, SeedOption, SeedQuestion, SeedTopic };
