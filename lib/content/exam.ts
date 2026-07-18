/**
 * lib/content/exam.ts
 *
 * Bundled-content replacement for lib/db/queries/exam.ts. Shuffles the full
 * merged question pool and takes up to 50 for the mock exam.
 */

import { allQuestions, questionsForCourse } from "@/lib/content/_seed";
import type { ExamQuestion, TheoryCourse } from "@/lib/content/types";

/** Fisher-Yates shuffle — does not mutate the input array. */
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Fetch a shuffled selection of up to 50 questions drawn from every topic. */
export function getExamQuestions(course: TheoryCourse = "ftt"): ExamQuestion[] {
  const bySlug = new Map(
    allQuestions().map((question) => [question.slug, question]),
  );
  return shuffle(
    questionsForCourse(course)
      .map((question) => bySlug.get(question.slug))
      .filter((question): question is ExamQuestion => question !== undefined),
  ).slice(0, 50);
}
