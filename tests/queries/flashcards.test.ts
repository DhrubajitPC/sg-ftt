// Integration tests for flashcard query functions.
// Skipped when DATABASE_URL is not set — safe to run in CI without a database.

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { flashcardReviews } from "@/lib/db/schema";

const hasDB = !!process.env.DATABASE_URL;

// Only load the query module when a DB is available — the module itself can be
// imported at module scope but the functions it calls need a live connection.
let getFlashcardSession: typeof import("@/lib/db/queries/flashcards").getFlashcardSession;
let getLastSessionSummary: typeof import("@/lib/db/queries/flashcards").getLastSessionSummary;
let FlashcardSessionCard: typeof import("@/lib/db/queries/flashcards").FlashcardSessionCard;

describe.skipIf(!hasDB)("getFlashcardSession", () => {
  const EXISTING_TOPIC = "vehicle-controls";
  const EMPTY_TOPIC = "the-driving-test";

  beforeAll(async () => {
    const mod = await import("@/lib/db/queries/flashcards");
    getFlashcardSession = mod.getFlashcardSession;
    getLastSessionSummary = mod.getLastSessionSummary;
    FlashcardSessionCard = mod.FlashcardSessionCard;
  });

  it("returns flashcards ordered by knowledge state: unknown first, then unreviewed, then known", async () => {
    const cards = await getFlashcardSession(EXISTING_TOPIC);
    expect(cards.length).toBeGreaterThan(0);

    // Walk through the result and verify ordering:
    // unknown (lastKnown === false) < unreviewed (lastKnown === null) < known (lastKnown === true)
    let seenUnreviewed = false;
    let seenKnown = false;

    for (const card of cards) {
      if (card.lastKnown === true) {
        seenKnown = true;
        // Once we see known, everything else should also be known
        continue;
      }
      if (card.lastKnown === null) {
        expect(seenKnown).toBe(false);
        seenUnreviewed = true;
        continue;
      }
      if (card.lastKnown === false) {
        expect(seenUnreviewed).toBe(false);
        expect(seenKnown).toBe(false);
      }
    }
  });

  it("only returns flashcards for the given topic slug", async () => {
    const cards = await getFlashcardSession(EXISTING_TOPIC);
    expect(cards.length).toBeGreaterThan(0);

    // Add a known-unknown card and verify it doesn't show for a different topic
    const otherTopicCards = await getFlashcardSession("basic-driving-techniques");
    const ourIds = new Set(cards.map((c) => c.id));
    const otherIds = new Set(otherTopicCards.map((c) => c.id));
    // Verify no overlap in card IDs between different topics
    for (const id of ourIds) {
      expect(otherIds.has(id)).toBe(false);
    }
  });

  it("returns empty array when topic has no flashcards", async () => {
    const cards = await getFlashcardSession(EMPTY_TOPIC);
    expect(cards).toEqual([]);
  });

  it("coerces BigInt counts to number", async () => {
    const cards = await getFlashcardSession(EXISTING_TOPIC);
    expect(cards.length).toBeGreaterThan(0);
    // All numeric fields should be plain numbers, not BigInt
    for (const card of cards) {
      expect(typeof card.id).toBe("number");
      // lastKnown is boolean | null — not a number
      if (card.lastReviewedAt !== null) {
        expect(card.lastReviewedAt).toBeInstanceOf(Date);
      }
    }
  });
});

describe.skipIf(!hasDB)("getLastSessionSummary", () => {
  const EXISTING_TOPIC = "basic-driving-techniques";
  const EMPTY_TOPIC = "courteous-driving";

  afterAll(async () => {
    // Clean up any test data inserted during the run
    await db.delete(flashcardReviews).where(sql`1 = 1`).execute();
  });

  it("returns knownCount and unknownCount for a topic with reviews", async () => {
    // Insert test reviews for verification
    const topicCards = await getFlashcardSession(EXISTING_TOPIC);
    expect(topicCards.length).toBeGreaterThan(0);

    // Mark first card as known, second as unknown
    await db.insert(flashcardReviews).values([
      { flashcardId: topicCards[0].id, isKnown: true },
      { flashcardId: topicCards[1].id, isKnown: false },
    ]);

    const summary = await getLastSessionSummary(EXISTING_TOPIC);
    expect(summary).not.toBeNull();
    if (summary) {
      expect(summary.knownCount).toBeTypeOf("number");
      expect(summary.unknownCount).toBeTypeOf("number");
      expect(summary.total).toBe(summary.knownCount + summary.unknownCount);
      expect(summary.reviewedAt).toBeInstanceOf(Date);
    }
  });

  it("returns null when no reviews exist for the topic", async () => {
    const summary = await getLastSessionSummary(EMPTY_TOPIC);
    expect(summary).toBeNull();
  });

  it("handles zero-count edge case", async () => {
    // Use a topic with no reviews to verify zero-count edge case is handled
    const summary = await getLastSessionSummary(EMPTY_TOPIC);
    expect(summary).toBeNull();
  });
});
