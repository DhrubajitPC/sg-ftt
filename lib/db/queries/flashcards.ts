/**
 * lib/db/queries/flashcards.ts
 *
 * Domain-level flashcard query functions.
 *
 * Ordering rules for getFlashcardSession (D-02):
 *   1. Previously marked unknown (lastKnown = false) — weakest, highest priority
 *   2. Never reviewed (lastKnown = null) — neutral priority
 *   3. Previously marked known (lastKnown = true) — strongest, lowest priority
 *   Within each priority group, oldest review date (or createdAt for unreviewed) first.
 *
 * Threat model T-04-01 / T-04-04: All slug parameters are bound via Drizzle ORM
 * eq() — never interpolated into SQL. Drizzle parameterises all queries (ASVS V5).
 */

import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { flashcardReviews, flashcards, topics } from "@/lib/db/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A flashcard enriched with the learner's latest review outcome.
 *
 * - `lastKnown`: the `isKnown` value from the most recent review, or `null`
 *   if the card has never been reviewed.
 * - `lastReviewedAt`: the timestamp of the most recent review, or `null`.
 */
export type FlashcardSessionCard = {
  id: number;
  front: string;
  back: string;
  lastKnown: boolean | null;
  lastReviewedAt: Date | null;
};

/**
 * Aggregate summary of a topic's flashcard reviews.
 *
 * `total` is the sum of knownCount + unknownCount.
 * `reviewedAt` is the timestamp of the most recent review in the set.
 */
export type LastSessionSummary = {
  total: number;
  knownCount: number;
  unknownCount: number;
  reviewedAt: Date;
};

// ---------------------------------------------------------------------------
// getFlashcardSession
// ---------------------------------------------------------------------------

/**
 * Fetch all flashcards for a topic, ordered by spaced-by-knowledge priority.
 *
 * Ordering:
 *   1. Previously unknown (lastKnown = false) — highest need to study
 *   2. Never reviewed (lastKnown = null) — neutral
 *   3. Previously known (lastKnown = true) — lowest need
 *   Within each group, cards are ordered oldest-first by their latest review
 *   date (or createdAt for unreviewed cards).
 *
 * @param topicSlug - The slug of the topic to fetch flashcards for.
 * @returns An array of FlashcardSessionCard, ordered by knowledge priority.
 */
export async function getFlashcardSession(
  topicSlug: string,
): Promise<FlashcardSessionCard[]> {
  // Step 1: Fetch all flashcards for the topic via topics JOIN.
  const flashcardRows = await db
    .select({
      id: flashcards.id,
      front: flashcards.front,
      back: flashcards.back,
      createdAt: flashcards.createdAt,
    })
    .from(flashcards)
    .innerJoin(topics, eq(flashcards.topicId, topics.id))
    .where(eq(topics.slug, topicSlug))
    .orderBy(flashcards.createdAt);

  if (flashcardRows.length === 0) return [];

  const cardIds = flashcardRows.map((r) => r.id);

  // Step 2: Fetch the latest review per flashcard using a subquery.
  // The MAX(reviewedAt) subquery finds the most recent review per card,
  // and the inner JOIN maps that back to the full review row.
  const maxReviewSubquery = db
    .select({
      flashcardId: flashcardReviews.flashcardId,
      maxReviewedAt: sql<Date>`max(${flashcardReviews.reviewedAt})`.as(
        "max_reviewed_at",
      ),
    })
    .from(flashcardReviews)
    .where(inArray(flashcardReviews.flashcardId, cardIds))
    .groupBy(flashcardReviews.flashcardId)
    .as("max_review");

  const reviewRows = await db
    .select({
      flashcardId: flashcardReviews.flashcardId,
      isKnown: flashcardReviews.isKnown,
      reviewedAt: flashcardReviews.reviewedAt,
    })
    .from(flashcardReviews)
    .innerJoin(
      maxReviewSubquery,
      and(
        eq(flashcardReviews.flashcardId, maxReviewSubquery.flashcardId),
        eq(flashcardReviews.reviewedAt, maxReviewSubquery.maxReviewedAt),
      ),
    );

  // Step 3: Build a map from flashcardId to the latest review.
  const reviewMap = new Map<number, { isKnown: boolean; reviewedAt: Date }>();
  for (const review of reviewRows) {
    reviewMap.set(review.flashcardId, {
      isKnown: review.isKnown,
      reviewedAt: review.reviewedAt,
    });
  }

  // Step 4: Merge flashcard data with review data and sort by knowledge priority.
  const cards: FlashcardSessionCard[] = flashcardRows.map((row) => {
    const review = reviewMap.get(row.id);
    return {
      id: row.id,
      front: row.front,
      back: row.back,
      lastKnown: review ? review.isKnown : null,
      lastReviewedAt: review ? review.reviewedAt : null,
    };
  });

  // Sort: unknown (priority 0) < unreviewed (priority 1) < known (priority 2).
  // Within each priority group, oldest review/creation date first.
  cards.sort((a, b) => {
    const priorityA = a.lastKnown === false ? 0 : a.lastKnown === null ? 1 : 2;
    const priorityB = b.lastKnown === false ? 0 : b.lastKnown === null ? 1 : 2;

    if (priorityA !== priorityB) return priorityA - priorityB;

    const dateA = a.lastReviewedAt ?? new Date(0);
    const dateB = b.lastReviewedAt ?? new Date(0);
    return dateA.getTime() - dateB.getTime();
  });

  return cards;
}

// ---------------------------------------------------------------------------
// getLastSessionSummary
// ---------------------------------------------------------------------------

/**
 * Fetch aggregate known/unknown counts for all flashcard reviews in a topic.
 *
 * Returns null when no reviews exist for the topic (total === 0).
 * Uses PostgreSQL's COUNT(*) FILTER (WHERE ...) syntax for type-safe
 * conditional aggregation in a single query pass.
 *
 * @param topicSlug - The slug of the topic to get summary for.
 * @returns A LastSessionSummary object, or null if no reviews exist.
 */
export async function getLastSessionSummary(
  topicSlug: string,
): Promise<LastSessionSummary | null> {
  const rows = await db
    .select({
      knownCount:
        sql<number>`count(*) filter (where ${flashcardReviews.isKnown} = true)`.as(
          "known_count",
        ),
      unknownCount:
        sql<number>`count(*) filter (where ${flashcardReviews.isKnown} = false)`.as(
          "unknown_count",
        ),
      reviewedAt: sql<Date>`max(${flashcardReviews.reviewedAt})`.as(
        "last_reviewed_at",
      ),
    })
    .from(flashcardReviews)
    .innerJoin(flashcards, eq(flashcardReviews.flashcardId, flashcards.id))
    .innerJoin(topics, eq(flashcards.topicId, topics.id))
    .where(eq(topics.slug, topicSlug));

  if (rows.length === 0) return null;

  const row = rows[0];
  const knownCount = Number(row.knownCount);
  const unknownCount = Number(row.unknownCount);
  const total = knownCount + unknownCount;

  if (total === 0) return null;

  return {
    total,
    knownCount,
    unknownCount,
    reviewedAt: row.reviewedAt,
  };
}
