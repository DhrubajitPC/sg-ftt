// Integration tests for question query functions.
// Skipped when DATABASE_URL is not set — safe to run in CI without a database.

import { beforeAll, describe, expect, it } from "vitest";

const hasDB = !!process.env.DATABASE_URL;

let getQuizQuestionsByTopicSlug: typeof import("@/lib/db/queries/questions").getQuizQuestionsByTopicSlug;

describe.skipIf(!hasDB)("getQuizQuestionsByTopicSlug", () => {
  const LARGE_TOPIC = "basic-driving-techniques";
  const SMALL_TOPIC = "learner-driver-restrictions";

  beforeAll(async () => {
    const mod = await import("@/lib/db/queries/questions");
    getQuizQuestionsByTopicSlug = mod.getQuizQuestionsByTopicSlug;
  });

  it("returns up to `limit` questions for a topic with many questions", async () => {
    const questions = await getQuizQuestionsByTopicSlug(LARGE_TOPIC, 10);
    expect(questions.length).toBe(10);

    for (const q of questions) {
      expect(typeof q.id).toBe("number");
      expect(typeof q.stem).toBe("string");
      expect(Array.isArray(q.options)).toBe(true);
      expect(q.options.length).toBe(3);
    }
  });

  it("returns all questions when topic has fewer than limit", async () => {
    const questions = await getQuizQuestionsByTopicSlug(SMALL_TOPIC, 10);
    // learner-driver-restrictions has 1 question (fewer than limit=10)
    expect(questions.length).toBe(1);

    for (const q of questions) {
      expect(q.options.length).toBe(3);
    }
  });

  it("all options include isCorrect field", async () => {
    const questions = await getQuizQuestionsByTopicSlug(LARGE_TOPIC, 10);

    for (const q of questions) {
      for (const opt of q.options) {
        expect(typeof opt.isCorrect).toBe("boolean");
      }
    }
  });

  it("exactly one option per question is marked correct", async () => {
    const questions = await getQuizQuestionsByTopicSlug(LARGE_TOPIC, 10);

    for (const q of questions) {
      const correctCount = q.options.filter((o) => o.isCorrect).length;
      expect(correctCount).toBe(1);
    }
  });

  it("each question has exactly 3 options", async () => {
    const questions = await getQuizQuestionsByTopicSlug(LARGE_TOPIC, 10);

    for (const q of questions) {
      expect(q.options.length).toBe(3);
    }
  });

  it("returns empty array for a non-existent slug", async () => {
    const questions = await getQuizQuestionsByTopicSlug(
      "non-existent-slug",
      10,
    );
    expect(questions).toEqual([]);
  });

  it("returned questions have unique IDs (no duplicates)", async () => {
    const questions = await getQuizQuestionsByTopicSlug(LARGE_TOPIC, 10);
    const ids = questions.map((q) => q.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("result order differs between calls (randomness check)", async () => {
    const result1 = await getQuizQuestionsByTopicSlug(LARGE_TOPIC, 10);
    const result2 = await getQuizQuestionsByTopicSlug(LARGE_TOPIC, 10);

    const ids1 = result1.map((q) => q.id);
    const ids2 = result2.map((q) => q.id);

    // On a pool of 194 questions, identical ordering is extremely unlikely.
    expect(ids1).not.toEqual(ids2);
  });
});
