// tests/db/schema.test.ts
// Unit test: asserts the Drizzle schema exports all expected table objects
// and that SQL table names match the spec.
//
// Wave 1: lib/db/schema.ts now exists — DATABASE_URL guard removed.
// This is a pure TypeScript unit test with no database dependency.

import { getTableName } from "drizzle-orm";
import * as schema from "@/lib/db/schema";

describe("DB schema — table exports", () => {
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
