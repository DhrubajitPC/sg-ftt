/**
 * lib/db/queries/questions.ts
 *
 * Domain-level question query functions.
 *
 * getQuizQuestionsByTopicSlug provides randomly-selected questions for a topic
 * quiz, using a two-step query to minimise PostgreSQL RANDOM() scope.
 *
 * Threat model:
 *   T-05-02 — isCorrect flag is included in the option data sent to the client.
 *             This is an accepted risk in V1 (single-user learning tool).
 *
 * Security (T-04-01 / T-04-04): All slug parameters are bound via Drizzle ORM
 * eq() — never interpolated into SQL. Drizzle parameterises all queries (ASVS V5).
 */

import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { questionOptions, questions, topics } from "@/lib/db/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A single answer option for a quiz question.
 *
 * - `id`: unique identifier for the option.
 * - `letter`: the option letter (e.g., "A", "B", "C").
 * - `text`: the option text / answer body.
 * - `isCorrect`: whether this option is the correct answer.
 */
export type QuizOption = {
  id: number;
  letter: string;
  text: string;
  isCorrect: boolean;
};

/**
 * A quiz question with its answer options.
 *
 * - `id`: unique identifier for the question.
 * - `stem`: the question stem / body text.
 * - `options`: the set of answer options for this question (typically 3).
 */
export type QuizQuestion = {
  imageRef: string | null;
  id: number;
  stem: string;
  options: QuizOption[];
};

// ---------------------------------------------------------------------------
// getQuizQuestionsByTopicSlug
// ---------------------------------------------------------------------------

/**
 * Fetch a random selection of questions for a topic quiz.
 *
 * Uses a two-step query: first selects random question IDs via PostgreSQL
 * ORDER BY RANDOM(), then fetches the full question rows with their options.
 * Topics with fewer than `limit` questions return all available questions.
 *
 * Security note: All slug parameters are bound via Drizzle eq() — never
 * interpolated into SQL strings (ASVS V5 parameterised queries).
 *
 * @param topicSlug - The slug of the topic to fetch questions for.
 * @param limit - Maximum number of questions to return (defaults to 10).
 * @returns An array of QuizQuestion, each with its options.
 */
export async function getQuizQuestionsByTopicSlug(
  topicSlug: string,
  limit: number = 10,
): Promise<QuizQuestion[]> {
  // Step 1: Select random question IDs for the given topic.
  const randomIdRows = await db
    .select({ id: questions.id })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .where(eq(topics.slug, topicSlug))
    .orderBy(sql`RANDOM()`)
    .limit(limit);

  if (randomIdRows.length === 0) return [];

  const randomIds = randomIdRows.map((r) => r.id);

  // Step 2: Fetch full questions with their options for the selected IDs.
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
    .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .where(inArray(questions.id, randomIds))
    .orderBy(questions.id, questionOptions.letter);

  // Build a Map of question id -> QuizQuestion from the raw rows.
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

    question.options.push({
      id: row.optionId,
      letter: row.letter,
      text: row.text,
      isCorrect: row.isCorrect,
    });
  }

  return Array.from(questionMap.values());
}
