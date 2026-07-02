// tests/seed/topics.test.ts
// Unit test: validates that every seed item's topicSlug maps to a defined topic
// in the content manifest. Pure TypeScript — no database dependency.

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// ---------------------------------------------------------------------------
// Inline type definitions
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
// Glob and merge all seed files
// ---------------------------------------------------------------------------

let merged: SeedData;

beforeAll(() => {
  const seedDir = resolve(process.cwd(), "content/seed");
  const seedFiles = readdirSync(seedDir)
    .filter((f) => f.endsWith(".json"))
    .sort();

  merged = { topics: [], flashcards: [], questions: [] };
  for (const file of seedFiles) {
    const filePath = join(seedDir, file);
    const data: SeedData = JSON.parse(
      readFileSync(filePath, "utf-8"),
    ) as SeedData;
    merged.topics.push(...data.topics);
    merged.flashcards.push(...data.flashcards);
    merged.questions.push(...data.questions);
  }
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Seed data — topic mapping", () => {
  it("topics.json defines at least one topic", () => {
    expect(merged.topics.length).toBeGreaterThan(0);
  });

  it("every question's topicSlug resolves to a defined topic", () => {
    const topicSlugs = new Set(merged.topics.map((t) => t.slug));
    for (const question of merged.questions) {
      expect(topicSlugs.has(question.topicSlug)).toBe(true);
    }
  });

  it("every flashcard's topicSlug resolves to a defined topic", () => {
    const topicSlugs = new Set(merged.topics.map((t) => t.slug));
    for (const flashcard of merged.flashcards) {
      expect(topicSlugs.has(flashcard.topicSlug)).toBe(true);
    }
  });
});
