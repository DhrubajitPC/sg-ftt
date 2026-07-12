// Unit tests for the resolveQuizLimit domain helper.
// Pure logic — no database, runs unconditionally.

import { describe, expect, it } from "vitest";
import { resolveQuizLimit } from "@/lib/quiz/length";

describe("resolveQuizLimit", () => {
  it('returns the full topic count when lengthParam is "full"', () => {
    expect(resolveQuizLimit("full", 40)).toBe(40);
  });

  it("returns the default quick quiz length when lengthParam is undefined", () => {
    expect(resolveQuizLimit(undefined, 40)).toBe(10);
  });

  it("returns the full count for a topic smaller than the default", () => {
    expect(resolveQuizLimit("full", 5)).toBe(5);
  });

  it("returns the full count for a large topic with no cap", () => {
    expect(resolveQuizLimit("full", 200)).toBe(200);
  });

  it("falls back to the default for an unknown value", () => {
    expect(resolveQuizLimit("banana", 40)).toBe(10);
  });

  it("falls back to the default for an empty string", () => {
    expect(resolveQuizLimit("", 40)).toBe(10);
  });

  it("falls back to the default for an array value", () => {
    expect(resolveQuizLimit(["full"], 40)).toBe(10);
  });

  it("falls back to the default constant even for empty topics", () => {
    expect(resolveQuizLimit(undefined, 0)).toBe(10);
  });
});
