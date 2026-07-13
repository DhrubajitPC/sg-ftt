// Integration tests for the learn-view query functions.
// Skipped when DATABASE_URL is not set — safe to run in CI without a database.

import { beforeAll, describe, expect, it } from "vitest";

const hasDB = !!process.env.DATABASE_URL;

let getTopicQuestionReference: typeof import("@/lib/db/queries/learn").getTopicQuestionReference;
let getTopicFlashcardNotes: typeof import("@/lib/db/queries/learn").getTopicFlashcardNotes;

describe.skipIf(!hasDB)("learn queries", () => {
  // Large topic with many questions (194 seeded) and flashcards.
  const LARGE_TOPIC = "basic-driving-techniques";
  // Questions-only topic — no flashcards seeded (confirmed against
  // content/seed/flashcards.json, which only covers 5 of 9 topics).
  const QUESTIONS_ONLY_TOPIC = "the-driving-test";
  // Topic known to have flashcards seeded.
  const FLASHCARD_TOPIC = "vehicle-controls";

  beforeAll(async () => {
    const mod = await import("@/lib/db/queries/learn");
    getTopicQuestionReference = mod.getTopicQuestionReference;
    getTopicFlashcardNotes = mod.getTopicFlashcardNotes;
  });

  describe("getTopicQuestionReference", () => {
    it("returns ALL questions for a large topic (more than the quiz default of 10)", async () => {
      const questions = await getTopicQuestionReference(LARGE_TOPIC);
      expect(questions.length).toBeGreaterThan(10);

      for (const q of questions) {
        expect(typeof q.id).toBe("number");
        expect(typeof q.stem).toBe("string");
        expect(Array.isArray(q.options)).toBe(true);
        expect(q.options.length).toBe(3);
      }
    });

    it("exactly one option per question is marked correct", async () => {
      const questions = await getTopicQuestionReference(LARGE_TOPIC);

      for (const q of questions) {
        const correctCount = q.options.filter((o) => o.isCorrect).length;
        expect(correctCount).toBe(1);
      }
    });

    it("returns empty array for a non-existent slug", async () => {
      const questions = await getTopicQuestionReference("non-existent-slug");
      expect(questions).toEqual([]);
    });

    it("returns a stable id-ordered sequence across two calls", async () => {
      const result1 = await getTopicQuestionReference(LARGE_TOPIC);
      const result2 = await getTopicQuestionReference(LARGE_TOPIC);

      const ids1 = result1.map((q) => q.id);
      const ids2 = result2.map((q) => q.id);

      // Deterministic ordering — the opposite of the quiz randomness check.
      expect(ids1).toEqual(ids2);

      // Ordering is ascending by question id.
      const sortedIds1 = [...ids1].sort((a, b) => a - b);
      expect(ids1).toEqual(sortedIds1);
    });
  });

  describe("getTopicFlashcardNotes", () => {
    it("returns non-empty front/back notes for a topic known to have flashcards", async () => {
      const notes = await getTopicFlashcardNotes(FLASHCARD_TOPIC);
      expect(notes.length).toBeGreaterThan(0);

      for (const note of notes) {
        expect(typeof note.id).toBe("number");
        expect(typeof note.front).toBe("string");
        expect(note.front.length).toBeGreaterThan(0);
        expect(typeof note.back).toBe("string");
        expect(note.back.length).toBeGreaterThan(0);
      }
    });

    it("returns [] for a questions-only topic", async () => {
      const notes = await getTopicFlashcardNotes(QUESTIONS_ONLY_TOPIC);
      expect(notes).toEqual([]);
    });
  });
});
