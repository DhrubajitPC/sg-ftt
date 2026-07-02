// tests/seed/validate.test.ts
// Unit test: validates all content/seed/*.json files against structural constraints.
// Pure TypeScript — no database dependency, runs unconditionally.

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// ---------------------------------------------------------------------------
// Inline type definitions matching SeedData structure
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

describe("Seed structural validation", () => {
  it("every question has exactly one isCorrect:true option", () => {
    for (const question of merged.questions) {
      const correctCount = question.options.filter((o) => o.isCorrect).length;
      expect(correctCount).toBe(1);
    }
  });

  it("all slugs are unique across questions", () => {
    const slugs = merged.questions.map((q) => q.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("all slugs are unique across flashcards", () => {
    const slugs = merged.flashcards.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every question has all required fields", () => {
    for (const question of merged.questions) {
      expect(question.slug).toBeTruthy();
      expect(question.topicSlug).toBeTruthy();
      expect(question.stem).toBeTruthy();
      expect(question.options).toBeDefined();
      expect(question.options.length).toBeGreaterThan(0);
    }
  });

  it("every flashcard has all required fields", () => {
    for (const flashcard of merged.flashcards) {
      expect(flashcard.slug).toBeTruthy();
      expect(flashcard.topicSlug).toBeTruthy();
      expect(flashcard.front).toBeTruthy();
      expect(flashcard.back).toBeTruthy();
    }
  });

  it("every topic has all required fields", () => {
    for (const topic of merged.topics) {
      expect(topic.slug).toBeTruthy();
      expect(topic.name).toBeTruthy();
    }
  });

  it("no duplicate option letters within a question", () => {
    for (const question of merged.questions) {
      const letters = question.options.map((o) => o.letter);
      expect(new Set(letters).size).toBe(letters.length);
    }
  });

  it("every seed item's topicSlug resolves to a defined topic", () => {
    const topicSlugs = new Set(merged.topics.map((t) => t.slug));
    for (const question of merged.questions) {
      expect(topicSlugs.has(question.topicSlug)).toBe(true);
    }
    for (const flashcard of merged.flashcards) {
      expect(topicSlugs.has(flashcard.topicSlug)).toBe(true);
    }
  });

  it("all option letters are single uppercase characters", () => {
    for (const question of merged.questions) {
      for (const option of question.options) {
        expect(option.letter).toMatch(/^[A-Z]$/);
      }
    }
  });
});
