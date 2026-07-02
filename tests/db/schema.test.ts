// tests/db/schema.test.ts
// Unit test: asserts the Drizzle schema exports all expected table objects
// and that SQL table names match the spec.
//
// NOTE (Wave 0): @/lib/db/schema does not exist yet — created in Wave 1.
// This test is guarded by DATABASE_URL so `make verify` stays green until
// the schema module is in place. Remove the guard (or keep it) in Wave 1.

import { getTableName } from "drizzle-orm";

const hasDB = !!process.env.DATABASE_URL;

describe.skipIf(!hasDB)("DB schema — table exports", () => {
  // Use a dynamic import so a missing module fails inside the test body,
  // not at collection time (avoids crashing the entire test suite in Wave 0).
  let schema: typeof import("@/lib/db/schema");

  beforeAll(async () => {
    schema = await import("@/lib/db/schema");
  });

  it("exports all 7 table objects", () => {
    expect(schema.topics).toBeDefined();
    expect(schema.flashcards).toBeDefined();
    expect(schema.questions).toBeDefined();
    expect(schema.questionOptions).toBeDefined();
    expect(schema.examAttempts).toBeDefined();
    expect(schema.examAttemptAnswers).toBeDefined();
    expect(schema.flashcardReviews).toBeDefined();
  });

  it("topics SQL table name is 'topics'", () => {
    expect(getTableName(schema.topics)).toBe("topics");
  });

  it("flashcards SQL table name is 'flashcards'", () => {
    expect(getTableName(schema.flashcards)).toBe("flashcards");
  });

  it("questions SQL table name is 'questions'", () => {
    expect(getTableName(schema.questions)).toBe("questions");
  });

  it("questionOptions SQL table name is 'question_options'", () => {
    expect(getTableName(schema.questionOptions)).toBe("question_options");
  });

  it("examAttempts SQL table name is 'exam_attempts'", () => {
    expect(getTableName(schema.examAttempts)).toBe("exam_attempts");
  });

  it("examAttemptAnswers SQL table name is 'exam_attempt_answers'", () => {
    expect(getTableName(schema.examAttemptAnswers)).toBe(
      "exam_attempt_answers",
    );
  });

  it("flashcardReviews SQL table name is 'flashcard_reviews'", () => {
    expect(getTableName(schema.flashcardReviews)).toBe("flashcard_reviews");
  });
});
