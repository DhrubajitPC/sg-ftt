/**
 * lib/db/queries/topics.ts
 *
 * Domain-level topic queries with flashcard and question counts.
 *
 * CRITICAL: Uses COUNT(DISTINCT ...) in both count fields to prevent
 * cross-product inflation from multiple LEFT JOINs. Without DISTINCT,
 * a topic with 10 flashcards and 5 questions produces count=50 instead
 * of count=10 (RESEARCH.md Pitfall 2).
 *
 * Threat model T-03-01: slug parameter is bound to a Drizzle ORM
 * prepared statement — never interpolated into SQL. Drizzle parameterizes
 * all queries via the ORM layer (ASVS V5).
 */

import { eq } from "drizzle-orm";
import { countDistinct } from "drizzle-orm/sql/functions/aggregate";
import { db } from "@/lib/db/client";
import { flashcards, questions, topics } from "@/lib/db/schema";

/**
 * A topic enriched with the count of its flashcards and questions.
 */
export type TopicWithCounts = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  flashcardCount: number;
  questionCount: number;
};

/**
 * Fetch all topics ordered by id, each with flashcard and question counts.
 *
 * Uses LEFT JOIN + COUNT(DISTINCT) to avoid cross-product inflation from
 * the two parallel join legs.
 */
export async function getTopicsWithCounts(): Promise<TopicWithCounts[]> {
  const rows = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      name: topics.name,
      description: topics.description,
      flashcardCount: countDistinct(flashcards.id),
      questionCount: countDistinct(questions.id),
    })
    .from(topics)
    .leftJoin(flashcards, eq(flashcards.topicId, topics.id))
    .leftJoin(questions, eq(questions.topicId, topics.id))
    .groupBy(topics.id, topics.slug, topics.name, topics.description)
    .orderBy(topics.id);

  // Drizzle may return BigInt for aggregated columns — coerce to number.
  return rows.map((row) => ({
    ...row,
    flashcardCount: Number(row.flashcardCount),
    questionCount: Number(row.questionCount),
  }));
}

/**
 * Fetch a single topic by slug, with flashcard and question counts.
 *
 * Returns null when the slug does not match any topic.
 */
export async function getTopicBySlug(
  slug: string,
): Promise<TopicWithCounts | null> {
  const rows = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      name: topics.name,
      description: topics.description,
      flashcardCount: countDistinct(flashcards.id),
      questionCount: countDistinct(questions.id),
    })
    .from(topics)
    .leftJoin(flashcards, eq(flashcards.topicId, topics.id))
    .leftJoin(questions, eq(questions.topicId, topics.id))
    .where(eq(topics.slug, slug))
    .groupBy(topics.id, topics.slug, topics.name, topics.description)
    .limit(1);

  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];
  return {
    ...row,
    flashcardCount: Number(row.flashcardCount),
    questionCount: Number(row.questionCount),
  };
}
