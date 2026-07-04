// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type {
  FlashcardSessionCard,
  LastSessionSummary,
} from "@/lib/db/queries/flashcards";

// Mock the Server Action module entirely.
vi.mock("@/lib/actions/flashcards", () => ({
  saveFlashcardMark: vi.fn().mockResolvedValue({ success: true }),
}));

import { FlashcardSession } from "@/components/flashcards/FlashcardSession";
import { saveFlashcardMark } from "@/lib/actions/flashcards";

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const mockCards: FlashcardSessionCard[] = [
  {
    id: 1,
    front: "What is the speed limit in a school zone?",
    back: "40 km/h",
    lastKnown: null,
    lastReviewedAt: null,
  },
  {
    id: 2,
    front: "What does a red traffic light mean?",
    back: "Stop",
    lastKnown: null,
    lastReviewedAt: null,
  },
];

const mockLastSession: LastSessionSummary = {
  total: 2,
  knownCount: 1,
  unknownCount: 1,
  reviewedAt: new Date("2026-07-04T10:00:00Z"),
};

// ---------------------------------------------------------------------------
// Helper: mock saveFlashcardMark to return success for the next call
// ---------------------------------------------------------------------------

function mockSaveSuccess() {
  vi.mocked(saveFlashcardMark).mockResolvedValueOnce({ success: true });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("FlashcardSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders first card front initially with card counter", () => {
    render(<FlashcardSession cards={mockCards} lastSession={null} />);

    expect(screen.getByText("Card 1 of 2")).toBeDefined();
    expect(
      screen.getByText("What is the speed limit in a school zone?"),
    ).toBeDefined();
  });

  it("reveals back and shows mark buttons on click", () => {
    render(<FlashcardSession cards={mockCards} lastSession={null} />);

    // Click the card front to reveal the back
    fireEvent.click(
      screen.getByText("What is the speed limit in a school zone?"),
    );

    expect(screen.getByText("40 km/h")).toBeDefined();
    expect(screen.getByText("I Knew It")).toBeDefined();
    expect(screen.getByText("Didn't Know")).toBeDefined();
  });

  it("advances to next card after marking known", async () => {
    mockSaveSuccess();

    render(<FlashcardSession cards={mockCards} lastSession={null} />);

    // Reveal back
    fireEvent.click(
      screen.getByText("What is the speed limit in a school zone?"),
    );
    fireEvent.click(screen.getByText("I Knew It"));

    // Should advance to card 2 front
    expect(await screen.findByText("Card 2 of 2")).toBeDefined();
    expect(
      screen.getByText("What does a red traffic light mean?"),
    ).toBeDefined();
  });

  it("advances to next card after marking unknown", async () => {
    mockSaveSuccess();

    render(<FlashcardSession cards={mockCards} lastSession={null} />);

    // Reveal back
    fireEvent.click(
      screen.getByText("What is the speed limit in a school zone?"),
    );
    fireEvent.click(screen.getByText("Didn't Know"));

    // Should advance to card 2 front
    expect(await screen.findByText("Card 2 of 2")).toBeDefined();
    expect(
      screen.getByText("What does a red traffic light mean?"),
    ).toBeDefined();
  });

  it("shows session summary after last card", async () => {
    // First card: mark as known
    mockSaveSuccess();
    render(<FlashcardSession cards={mockCards} lastSession={null} />);

    // Mark card 1 as known
    fireEvent.click(
      screen.getByText("What is the speed limit in a school zone?"),
    );
    fireEvent.click(screen.getByText("I Knew It"));
    expect(await screen.findByText("Card 2 of 2")).toBeDefined();

    // Mark card 2 as unknown
    mockSaveSuccess();
    fireEvent.click(screen.getByText("What does a red traffic light mean?"));
    fireEvent.click(screen.getByText("Didn't Know"));

    // Should show session summary
    expect(await screen.findByText("Session Complete")).toBeDefined();
    expect(screen.getByText(/You studied 2 cards/)).toBeDefined();
    expect(screen.getAllByText("1")).toHaveLength(2); // known + unknown both equal 1
    expect(screen.getByText("Study Again")).toBeDefined();
  });

  it("shows return state when lastSession is provided", () => {
    render(
      <FlashcardSession cards={mockCards} lastSession={mockLastSession} />,
    );

    expect(screen.getByText("Last Session")).toBeDefined();
    expect(screen.getByText(/You studied 2 cards/)).toBeDefined();
    expect(screen.getByText("Study Again")).toBeDefined();
  });

  it("starts session when Study Again is clicked from return state", () => {
    render(
      <FlashcardSession cards={mockCards} lastSession={mockLastSession} />,
    );

    fireEvent.click(screen.getByText("Study Again"));

    // Should show the first card
    expect(screen.getByText("Card 1 of 2")).toBeDefined();
    expect(
      screen.getByText("What is the speed limit in a school zone?"),
    ).toBeDefined();
  });

  it("shows error message when save fails", async () => {
    vi.mocked(saveFlashcardMark).mockResolvedValueOnce({
      error: "Failed to save flashcard mark. Please try again.",
    });

    render(<FlashcardSession cards={mockCards} lastSession={null} />);

    // Reveal back and click mark button
    fireEvent.click(
      screen.getByText("What is the speed limit in a school zone?"),
    );
    fireEvent.click(screen.getByText("I Knew It"));

    // Should show error message
    expect(
      await screen.findByText(
        "Failed to save flashcard mark. Please try again.",
      ),
    ).toBeDefined();
  });
});
