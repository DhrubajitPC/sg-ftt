// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnswerReference } from "@/components/learn/AnswerReference";
import type { QuizOption } from "@/lib/db/queries/questions";

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const mockOptions: QuizOption[] = [
  { id: 1, letter: "A", text: "Stop and give way", isCorrect: false },
  { id: 2, letter: "B", text: "Proceed with caution", isCorrect: true },
  { id: 3, letter: "C", text: "Accelerate through", isCorrect: false },
];

function getOptionRow(_letter: string, text: string) {
  return screen.getByText(text).closest("div") as HTMLElement;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("AnswerReference", () => {
  it("marks the correct option with the Go Green verdict (icon + tint)", () => {
    render(
      <AnswerReference stem="What should you do?" options={mockOptions} />,
    );

    const correctOption = getOptionRow("B", "Proceed with caution");
    expect(correctOption.className).toContain("border-emerald-600");
    expect(correctOption.className).toContain("bg-emerald-50");
    expect(correctOption.querySelector("svg.lucide-check")).not.toBeNull();
  });

  it("leaves non-correct options neutral — not red, not dimmed", () => {
    render(
      <AnswerReference stem="What should you do?" options={mockOptions} />,
    );

    const wrongOptionA = getOptionRow("A", "Stop and give way");
    const wrongOptionC = getOptionRow("C", "Accelerate through");

    for (const row of [wrongOptionA, wrongOptionC]) {
      expect(row.className).not.toContain("border-emerald-600");
      expect(row.className).not.toContain("border-red-600");
      expect(row.className).not.toContain("bg-red-50");
      expect(row.className).not.toContain("opacity-50");
      expect(row.querySelector("svg.lucide-check")).toBeNull();
    }
  });

  it("renders the question stem", () => {
    render(
      <AnswerReference
        stem="What should you do at a give-way sign?"
        options={mockOptions}
      />,
    );

    expect(
      screen.getByText(/What should you do at a give-way sign\?/),
    ).toBeDefined();
  });

  it("renders a reference image when imageRef is provided", () => {
    render(
      <AnswerReference
        stem="What should you do?"
        options={mockOptions}
        imageRef="q123.jpg"
      />,
    );

    const img = screen.getByRole("img");
    expect(img.getAttribute("src")).toBe("/questions/q123.jpg");
  });

  it("renders no image when imageRef is null", () => {
    render(
      <AnswerReference
        stem="What should you do?"
        options={mockOptions}
        imageRef={null}
      />,
    );

    expect(screen.queryByRole("img")).toBeNull();
  });
});
