/**
 * lib/content/flashcards.ts
 *
 * Bundled-content replacement for lib/db/queries/flashcards.ts (content
 * half). The knowledge-priority ordering that previously joined
 * flashcardReviews now happens client-side (Task 2) after a Dexie read —
 * this module just returns the topic's cards in seed (slug-sorted) order.
 */

import { allFlashcards, flashcardsForTopic } from "@/lib/content/_seed";
import type { FlashcardNote, FlashcardSessionCard } from "@/lib/content/types";

/**
 * Fetch all flashcards for a topic, in seed order. `lastKnown` and
 * `lastReviewedAt` are always null at the content level — the client
 * layers Dexie review state on top after render.
 */
export function getFlashcardSession(topicSlug: string): FlashcardSessionCard[] {
  const bySlug = new Map(allFlashcards().map((f) => [f.slug, f]));
  return flashcardsForTopic(topicSlug)
    .map((seedCard) => bySlug.get(seedCard.slug))
    .filter((c): c is FlashcardSessionCard => c !== undefined);
}

/** Fetch the full flashcard list for a topic as readable study notes. */
export function getTopicFlashcardNotes(topicSlug: string): FlashcardNote[] {
  return getFlashcardSession(topicSlug).map((c) => ({
    id: c.id,
    slug: c.slug,
    front: c.front,
    back: c.back,
  }));
}
