/**
 * lib/content/topics.ts
 *
 * Bundled-content replacement for lib/db/queries/topics.ts. Reads from the
 * merged, build-time content module instead of Postgres.
 */

import { allTopics } from "@/lib/content/_seed";
import type { TheoryCourse, TopicWithCounts } from "@/lib/content/types";

/**
 * Fetch all topics in seed order, each with flashcard and question counts.
 */
export function getTopicsWithCounts(course?: TheoryCourse): TopicWithCounts[] {
  const topics = allTopics();
  return course ? topics.filter((topic) => topic.course === course) : topics;
}

/**
 * Fetch a single topic by slug, with flashcard and question counts.
 * Returns null when the slug does not match any topic.
 */
export function getTopicBySlug(slug: string): TopicWithCounts | null {
  return allTopics().find((t) => t.slug === slug) ?? null;
}
