// @vitest-environment jsdom
//
// Dexie is IndexedDB-backed; jsdom itself has no IndexedDB implementation,
// so vitest.config.ts registers "fake-indexeddb/auto" globally in
// setupFiles. This spec exercises the full round trip: saveQuizAttempt and
// saveFlashcardMark against the real db.ts schema, plus the pure
// computeProgressStats/computeMistakes aggregation functions.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getQuizQuestionsByTopicSlug } from "@/lib/content/questions";
import { db } from "@/lib/dexie/db";
import { computeMistakes } from "@/lib/dexie/mistakes";
import { computeProgressStats } from "@/lib/dexie/progress";
import { saveFlashcardMark, saveQuizAttempt } from "@/lib/dexie/repository";

beforeEach(async () => {
  await db.open();
});

afterEach(async () => {
  await db.attempts.clear();
  await db.attemptAnswers.clear();
  await db.flashcardReviews.clear();
});

describe("saveQuizAttempt", () => {
  it("inserts one attempt row and N answer rows linked by attemptId", async () => {
    const { attemptId } = await saveQuizAttempt({
      topicSlug: "vehicle-controls",
      type: "quiz",
      score: 2,
      totalQuestions: 3,
      answers: [
        {
          questionSlug: "ftt_p9_q04",
          selectedOptionLetter: "C",
          isCorrect: true,
        },
        {
          questionSlug: "ftt_p9_q05",
          selectedOptionLetter: "A",
          isCorrect: true,
        },
        {
          questionSlug: "ftt_p9_q06",
          selectedOptionLetter: "B",
          isCorrect: false,
        },
      ],
    });

    expect(typeof attemptId).toBe("number");

    const attempt = await db.attempts.get(attemptId);
    expect(attempt).toMatchObject({
      type: "quiz",
      topicSlug: "vehicle-controls",
      score: 2,
      totalQuestions: 3,
    });

    const answers = await db.attemptAnswers
      .where("attemptId")
      .equals(attemptId)
      .toArray();
    expect(answers).toHaveLength(3);
    expect(answers.every((a) => a.attemptId === attemptId)).toBe(true);
  });

  it("stores topicSlug null and type mock for a mock exam attempt", async () => {
    const { attemptId } = await saveQuizAttempt({
      topicSlug: null,
      type: "mock",
      score: 45,
      totalQuestions: 50,
      answers: [],
    });

    const attempt = await db.attempts.get(attemptId);
    expect(attempt?.type).toBe("mock");
    expect(attempt?.topicSlug).toBeNull();
  });
});

describe("saveFlashcardMark", () => {
  it("inserts a flashcardReviews row with the given slug and isKnown", async () => {
    await saveFlashcardMark("vehicle-controls-steering-wheel-function", true);

    const reviews = await db.flashcardReviews
      .where("flashcardSlug")
      .equals("vehicle-controls-steering-wheel-function")
      .toArray();

    expect(reviews).toHaveLength(1);
    expect(reviews[0]).toMatchObject({
      flashcardSlug: "vehicle-controls-steering-wheel-function",
      isKnown: true,
    });
    expect(typeof reviews[0].reviewedAt).toBe("number");
  });
});

describe("computeProgressStats", () => {
  it("aggregates per-topic totals/accuracy sorted weakest-first (pure, no Dexie)", () => {
    const stats = computeProgressStats([
      {
        id: 1,
        attemptId: 1,
        questionSlug: "ftt_p9_q04", // vehicle-controls, correct
        selectedOptionLetter: "C",
        isCorrect: true,
      },
      {
        id: 2,
        attemptId: 1,
        questionSlug: "ftt_p1_q01", // driving-in-traffic, correct
        selectedOptionLetter: "A",
        isCorrect: true,
      },
      {
        id: 3,
        attemptId: 1,
        questionSlug: "ftt_p1_q11", // driving-in-traffic, wrong
        selectedOptionLetter: "A",
        isCorrect: false,
      },
    ]);

    expect(stats.totalQuestions).toBe(3);
    expect(stats.totalCorrect).toBe(2);

    const drivingStat = stats.topicStats.find(
      (s) => s.slug === "driving-in-traffic",
    );
    expect(drivingStat).toMatchObject({ total: 2, correct: 1, accuracy: 50 });

    const vehicleStat = stats.topicStats.find(
      (s) => s.slug === "vehicle-controls",
    );
    expect(vehicleStat).toMatchObject({ total: 1, correct: 1, accuracy: 100 });

    // Weakest-first ordering.
    expect(stats.topicStats[0].slug).toBe("driving-in-traffic");
  });
});

describe("computeMistakes", () => {
  it("resolves questionStem/selectedText/correctText from bundled content for a wrong answer", () => {
    const [question] = getQuizQuestionsByTopicSlug("vehicle-controls", 1);
    const wrongOption = question.options.find((o) => !o.isCorrect);
    const correctOption = question.options.find((o) => o.isCorrect);
    if (!wrongOption || !correctOption) {
      throw new Error("fixture question missing an expected option shape");
    }

    const mistakes = computeMistakes([
      {
        id: 1,
        attemptId: 1,
        questionSlug: question.slug,
        selectedOptionLetter: wrongOption.letter,
        isCorrect: false,
      },
    ]);

    expect(mistakes).toHaveLength(1);
    expect(mistakes[0]).toEqual({
      questionStem: question.stem,
      selectedText: wrongOption.text,
      correctText: correctOption.text,
    });
  });

  it("skips correct answers", () => {
    const mistakes = computeMistakes([
      {
        id: 1,
        attemptId: 1,
        questionSlug: "ftt_p9_q04",
        selectedOptionLetter: "C",
        isCorrect: true,
      },
    ]);

    expect(mistakes).toHaveLength(0);
  });
});
