/**
 * lib/db/schema.ts
 *
 * Drizzle ORM schema — single source of truth for the SG-FTT database.
 * Defines all 6 domain entities plus the QuestionOption child table (7 physical tables).
 *
 * Column naming convention:
 *   - SQL name: snake_case (passed as first arg to column helper)
 *   - TypeScript property: camelCase (Drizzle inference from the object key)
 *
 * Upsert keys (DATA-01 / D-02): tables that participate in idempotent upsert
 * carry a `slug` varchar marked notNull().unique() as the stable key.
 *
 * Child table FK rules:
 *   - questionOptions, examAttemptAnswers, flashcardReviews cascade on parent delete.
 *   - questions.topicId is the single shared pool key (EXAM-01 / QUIZ-01).
 */

import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// topics
// A grouping of flashcards and questions by subject area.
// slug is the stable upsert key for idempotent seed runs (D-02).
// ---------------------------------------------------------------------------
/** Topic: a thematic grouping of flashcards and questions (e.g. "Road Signs"). */
export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// flashcards
// A two-sided study card belonging to a topic.
// ---------------------------------------------------------------------------
/** Flashcard: a front/back study card grouped under a topic. */
export const flashcards = pgTable("flashcards", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id")
    .notNull()
    .references(() => topics.id),
  slug: varchar("slug", { length: 150 }).notNull().unique(),
  front: text("front").notNull(),
  back: text("back").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// questions
// Single shared pool of MCQ questions tagged by topic.
// Both topic quizzes (QUIZ-01) and mock exams (EXAM-01) draw from this table.
// topicId FK makes Question.topicId the discriminator for topic-specific queries.
// ---------------------------------------------------------------------------
/** Question: an MCQ question in the shared question bank, tagged by topic. */
export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id")
    .notNull()
    .references(() => topics.id),
  slug: varchar("slug", { length: 150 }).notNull().unique(),
  stem: text("stem").notNull(),
  /** Relative path into content/raw/… for the question image (used in Phase 2). */
  imageRef: text("image_ref"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// questionOptions
// Child table for MCQ answer options — avoids JSON; individually queryable.
// isCorrect (boolean) is the MCQ answer key; NOT stored as JSON on questions.
// Cascades on question delete so orphan options are never left behind.
// ---------------------------------------------------------------------------
/** QuestionOption: one answer choice for a MCQ question; isCorrect marks the key. */
export const questionOptions = pgTable(
  "question_options",
  {
    id: serial("id").primaryKey(),
    questionId: integer("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    letter: varchar("letter", { length: 1 }).notNull(),
    text: text("text").notNull(),
    isCorrect: boolean("is_correct").notNull().default(false),
  },
  (t) => [
    // Stable upsert key: one option per letter per question (D-02).
    unique("question_options_question_id_letter_unique").on(
      t.questionId,
      t.letter,
    ),
  ],
);

// ---------------------------------------------------------------------------
// examAttempts
// A single quiz or mock exam session.
// topicId is nullable — null means a mock exam spanning all topics.
// ---------------------------------------------------------------------------
/** ExamAttempt: one quiz or mock exam session; topicId is null for mock exams. */
export const examAttempts = pgTable("exam_attempts", {
  id: serial("id").primaryKey(),
  /** 'quiz' for a topic quiz, 'mock' for a full mock exam. */
  type: varchar("type", { length: 10 }).notNull(),
  topicId: integer("topic_id").references(() => topics.id),
  score: integer("score"),
  totalQuestions: integer("total_questions").notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// examAttemptAnswers
// Records the learner's answer to each question in an exam attempt.
// selectedOptionId is nullable when the question was skipped / not answered.
// Cascades on attempt delete so orphan answers are never left behind.
// ---------------------------------------------------------------------------
/** ExamAttemptAnswer: the learner's chosen option for one question in an attempt. */
export const examAttemptAnswers = pgTable("exam_attempt_answers", {
  id: serial("id").primaryKey(),
  examAttemptId: integer("exam_attempt_id")
    .notNull()
    .references(() => examAttempts.id, { onDelete: "cascade" }),
  questionId: integer("question_id")
    .notNull()
    .references(() => questions.id),
  /** Nullable: null when the question was skipped (no option selected). */
  selectedOptionId: integer("selected_option_id").references(
    () => questionOptions.id,
  ),
  isCorrect: boolean("is_correct").notNull(),
});

// ---------------------------------------------------------------------------
// flashcardReviews
// Records each time a learner reviews a flashcard and marks known/unknown.
// Cascades on flashcard delete.
// ---------------------------------------------------------------------------
/** FlashcardReview: a single spaced-repetition review event for a flashcard. */
export const flashcardReviews = pgTable("flashcard_reviews", {
  id: serial("id").primaryKey(),
  flashcardId: integer("flashcard_id")
    .notNull()
    .references(() => flashcards.id, { onDelete: "cascade" }),
  isKnown: boolean("is_known").notNull(),
  reviewedAt: timestamp("reviewed_at").defaultNow().notNull(),
});
