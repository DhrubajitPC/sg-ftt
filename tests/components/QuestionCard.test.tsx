// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  QuestionCard,
  type QuestionCardOption,
} from "@/components/quiz/QuestionCard";

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const mockOptions: QuestionCardOption[] = [
  {
    id: 1,
    letter: "A",
    text: "Stop and give way",
    isCorrect: false,
    imageRef: null,
  },
  {
    id: 2,
    letter: "B",
    text: "Proceed with caution",
    isCorrect: true,
    imageRef: null,
  },
  {
    id: 3,
    letter: "C",
    text: "Accelerate through",
    isCorrect: false,
    imageRef: null,
  },
  { id: 4, letter: "D", text: "Reverse", isCorrect: false, imageRef: null },
];

const noop = vi.fn();

function getOptionRow(letter: string, text: string) {
  return screen.getByLabelText(`Option ${letter}: ${text}`);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("QuestionCard", () => {
  it("reveals the correct answer after a wrong pick", () => {
    render(
      <QuestionCard
        stem="What should you do at a give-way sign?"
        options={mockOptions}
        selectedOptionId={1}
        onSelect={noop}
        disabled={true}
      />,
    );

    // Wrong pick (A) shows the red/Stop Red verdict
    const wrongPick = getOptionRow("A", "Stop and give way");
    expect(wrongPick.className).toContain("border-red-600");
    expect(wrongPick.className).toContain("bg-red-50");

    // Correct answer (B) is revealed with emerald/Go Green verdict, even
    // though it was not the option the learner selected.
    const correctOption = getOptionRow("B", "Proceed with caution");
    expect(correctOption.className).toContain("border-emerald-600");
    expect(correctOption.className).toContain("bg-emerald-50");

    // Icons travel with the verdict: Check on the correct option, X on the
    // wrong pick (color is never the only channel).
    expect(correctOption.querySelector("svg.lucide-check")).not.toBeNull();
    expect(wrongPick.querySelector("svg.lucide-x")).not.toBeNull();

    // The remaining, irrelevant options stay dimmed and non-interactive.
    const dimmedOption = getOptionRow("C", "Accelerate through");
    expect(dimmedOption.className).toContain("opacity-50");
    expect(dimmedOption.className).toContain("pointer-events-none");
  });

  it("does not double-highlight on a correct pick", () => {
    render(
      <QuestionCard
        stem="What should you do at a give-way sign?"
        options={mockOptions}
        selectedOptionId={2}
        onSelect={noop}
        disabled={true}
      />,
    );

    const rows = mockOptions.map((option) =>
      getOptionRow(option.letter, option.text),
    );

    const emeraldRows = rows.filter((row) =>
      row.className.includes("border-emerald-600"),
    );
    expect(emeraldRows).toHaveLength(1);
    expect(emeraldRows[0]).toBe(getOptionRow("B", "Proceed with caution"));

    const redRows = rows.filter((row) =>
      row.className.includes("border-red-600"),
    );
    expect(redRows).toHaveLength(0);
  });

  it("shows no verdict styling before a selection", () => {
    render(
      <QuestionCard
        stem="What should you do at a give-way sign?"
        options={mockOptions}
        selectedOptionId={null}
        onSelect={noop}
        disabled={false}
      />,
    );

    for (const option of mockOptions) {
      const row = getOptionRow(option.letter, option.text);
      expect(row.className).not.toContain("border-emerald-600");
      expect(row.className).not.toContain("border-red-600");
      expect(row.className).not.toContain("opacity-50");
    }
  });
});
