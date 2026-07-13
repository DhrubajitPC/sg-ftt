/**
 * lib/content/questions.ts
 *
 * Bundled-content replacement for lib/db/queries/questions.ts. Filters the
 * merged question array by topicSlug, shuffles for quiz variety, and slices
 * to the requested limit. Safe to call in a server component at build —
 * this never throws and never touches the network/DB.
 */

import { allQuestions, questionsForTopic } from "@/lib/content/_seed";
import type { QuizQuestion } from "@/lib/content/types";

/** Fisher-Yates shuffle — does not mutate the input array. */
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Look up the QuizQuestion (with its synthetic id) for every seed question
 * belonging to a topic, so the id assigned in lib/content/index.ts stays
 * consistent across every accessor.
 */
function questionsForSlugAsQuizQuestions(topicSlug: string): QuizQuestion[] {
  const bySlug = new Map(allQuestions().map((q) => [q.slug, q]));
  return questionsForTopic(topicSlug)
    .map((seedQuestion) => bySlug.get(seedQuestion.slug))
    .filter((q): q is QuizQuestion => q !== undefined);
}

/**
 * Fetch a random selection of questions for a topic quiz.
 *
 * Topics with fewer than `limit` questions return all available questions.
 *
 * @param topicSlug - The slug of the topic to fetch questions for.
 * @param limit - Maximum number of questions to return (defaults to 10).
 */
export function getQuizQuestionsByTopicSlug(
  topicSlug: string,
  limit = 10,
): QuizQuestion[] {
  return shuffle(questionsForSlugAsQuizQuestions(topicSlug)).slice(0, limit);
}
