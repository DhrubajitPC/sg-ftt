import { describe, it } from "vitest";

describe("getFlashcardSession", () => {
  it.todo(
    "returns flashcards ordered by knowledge state: unknown first, then unreviewed, then known",
  );

  it.todo("only returns flashcards for the given topic slug");

  it.todo("returns empty array when topic has no flashcards");

  it.todo("coerces BigInt counts to number");
});

describe("getLastSessionSummary", () => {
  it.todo("returns knownCount and unknownCount for a topic with reviews");

  it.todo("returns null when no reviews exist for the topic");

  it.todo("handles zero-count edge case");
});
