/**
 * scripts/seed.ts
 *
 * Idempotent seed runner — reads content/seed/seed.json and upserts all rows
 * into the live Postgres database by stable slug keys (D-02).
 *
 * FK insertion order (Pitfall 5):
 *   1. topics
 *   2. flashcards  (FK → topics)
 *   3. questions   (FK → topics)
 *   4. questionOptions (FK → questions, upsert key: questionId + letter)
 *
 * Security (T-01-02, T-01-03):
 *   - DATABASE_URL loaded from .env.local via @next/env, never hard-coded.
 *   - Errors logged as generic messages; raw driver internals not exposed.
 *
 * Run: pnpm tsx scripts/seed.ts  (wired to `make seed`)
 */

// loadEnvConfig MUST run before any DB import so DATABASE_URL is populated.
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

// Use relative paths — @/* alias may not resolve in tsx context (Open Question 2).
import * as schema from "../lib/db/schema";

// ---------------------------------------------------------------------------
// Type definitions matching content/seed/seed.json structure
// ---------------------------------------------------------------------------

interface SeedOption {
  letter: string;
  text: string;
  isCorrect: boolean;
}

interface SeedQuestion {
  slug: string;
  topicSlug: string;
  stem: string;
  imageRef?: string;
  options: SeedOption[];
}

interface SeedFlashcard {
  slug: string;
  topicSlug: string;
  front: string;
  back: string;
}

interface SeedTopic {
  slug: string;
  name: string;
  description?: string;
}

interface SeedData {
  topics: SeedTopic[];
  flashcards: SeedFlashcard[];
  questions: SeedQuestion[];
}

// ---------------------------------------------------------------------------
// Validate seed data integrity
// ---------------------------------------------------------------------------

function validateSeedData(data: SeedData): void {
  for (const question of data.questions) {
    const correctCount = question.options.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      throw new Error(
        `Seed validation failed: question "${question.slug}" has ${correctCount} correct option(s) — exactly 1 required.`,
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Main seed function (exported so tests can invoke it directly if needed)
// ---------------------------------------------------------------------------

export async function seed(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  // Load seed.json via fs.readFileSync — safe fallback if static JSON import
  // does not resolve under tsx (RESEARCH.md Open Question 2).
  const seedPath = resolve(process.cwd(), "content/seed/seed.json");
  const seedData: SeedData = JSON.parse(
    readFileSync(seedPath, "utf-8"),
  ) as SeedData;

  // Application-layer validation: exactly one correct option per question.
  validateSeedData(seedData);

  const client = postgres(process.env.DATABASE_URL);
  const db = drizzle(client, { schema });

  try {
    // 1. Upsert topics by slug
    for (const topic of seedData.topics) {
      await db
        .insert(schema.topics)
        .values({
          slug: topic.slug,
          name: topic.name,
          description: topic.description ?? null,
        })
        .onConflictDoUpdate({
          target: schema.topics.slug,
          set: { name: topic.name, description: topic.description ?? null },
        });
    }

    // 2. Build topicSlug → topicId map by querying all slugs we care about
    const topicIdMap = new Map<string, number>();
    for (const topicSeed of seedData.topics) {
      const rows = await db
        .select({ id: schema.topics.id })
        .from(schema.topics)
        .where(eq(schema.topics.slug, topicSeed.slug));
      if (rows[0]) {
        topicIdMap.set(topicSeed.slug, rows[0].id);
      }
    }

    // 3. Upsert flashcards by slug
    for (const flashcard of seedData.flashcards) {
      const topicId = topicIdMap.get(flashcard.topicSlug);
      if (topicId === undefined) {
        throw new Error(
          `Seed error: flashcard "${flashcard.slug}" references unknown topicSlug "${flashcard.topicSlug}"`,
        );
      }
      await db
        .insert(schema.flashcards)
        .values({
          slug: flashcard.slug,
          topicId,
          front: flashcard.front,
          back: flashcard.back,
        })
        .onConflictDoUpdate({
          target: schema.flashcards.slug,
          set: { topicId, front: flashcard.front, back: flashcard.back },
        });
    }

    // 4. Upsert questions by slug
    for (const question of seedData.questions) {
      const topicId = topicIdMap.get(question.topicSlug);
      if (topicId === undefined) {
        throw new Error(
          `Seed error: question "${question.slug}" references unknown topicSlug "${question.topicSlug}"`,
        );
      }
      await db
        .insert(schema.questions)
        .values({
          slug: question.slug,
          topicId,
          stem: question.stem,
          imageRef: question.imageRef ?? null,
        })
        .onConflictDoUpdate({
          target: schema.questions.slug,
          set: {
            topicId,
            stem: question.stem,
            imageRef: question.imageRef ?? null,
          },
        });

      // Resolve questionId for options upsert
      const questionRows = await db
        .select({ id: schema.questions.id })
        .from(schema.questions)
        .where(eq(schema.questions.slug, question.slug));
      const questionId = questionRows[0]?.id;
      if (questionId === undefined) {
        throw new Error(
          `Seed error: could not resolve id for question "${question.slug}" after upsert`,
        );
      }

      // 5. Upsert options by (questionId, letter) — requires unique constraint
      for (const option of question.options) {
        await db
          .insert(schema.questionOptions)
          .values({
            questionId,
            letter: option.letter,
            text: option.text,
            isCorrect: option.isCorrect,
          })
          .onConflictDoUpdate({
            target: [
              schema.questionOptions.questionId,
              schema.questionOptions.letter,
            ],
            set: { text: option.text, isCorrect: option.isCorrect },
          });
      }
    }

    console.log("Seed completed successfully.");
  } finally {
    // Mandatory: close connections so tsx does not hang (Pitfall 3).
    await client.end();
  }
}

// ---------------------------------------------------------------------------
// Entry point — run when executed directly via tsx
// ---------------------------------------------------------------------------

// Use void to satisfy no-floating-promises without top-level await
void seed().catch((err: unknown) => {
  // T-01-03: Log generic error message; do not expose raw driver internals or
  // the connection string.
  const message = err instanceof Error ? err.message : "Unknown error";
  console.error("Seed failed:", message);
  process.exit(1);
});
