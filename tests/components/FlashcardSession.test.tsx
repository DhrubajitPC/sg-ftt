// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { FlashcardSessionCard } from "@/lib/content/types";

// Mock the Dexie repository module entirely — the component no longer
// imports a Server Action, so the mock target moves to lib/dexie/repository.
// saveFlashcardMark now returns void (not { success: true }) on success.
vi.mock("@/lib/dexie/repository", () => ({
  saveFlashcardMark: vi.fn().mockResolvedValue(undefined),
}));

import {
  FlashcardSession,
  type LastSessionSummary,
} from "@/components/flashcards/FlashcardSession";
import { saveFlashcardMark } from "@/lib/dexie/repository";

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const mockCards: FlashcardSessionCard[] = [
  {
    id: 1,
    slug: "school-zone-speed-limit",
    front: "What is the speed limit in a school zone?",
    back: "40 km/h",
    lastKnown: null,
    lastReviewedAt: null,
  },
  {
    id: 2,
    slug: "red-light-meaning",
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
  reviewedAt: Date.now(),
};

// ---------------------------------------------------------------------------
// Helper: mock saveFlashcardMark to resolve for the next call
// ---------------------------------------------------------------------------

function mockSaveSuccess() {
  vi.mocked(saveFlashcardMark).mockResolvedValueOnce(undefined);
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
    expect(saveFlashcardMark).toHaveBeenCalledWith(
      "school-zone-speed-limit",
      true,
    );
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
    expect(saveFlashcardMark).toHaveBeenCalledWith(
      "school-zone-speed-limit",
      false,
    );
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
    vi.mocked(saveFlashcardMark).mockRejectedValueOnce(
      new Error("Failed to save flashcard mark. Please try again."),
    );

    render(<FlashcardSession cards={mockCards} lastSession={null} />);

    // Reveal back and click mark button
    fireEvent.click(
      screen.getByText("What is the speed limit in a school zone?"),
    );
    fireEvent.click(screen.getByText("I Knew It"));

    // Should show error message
    expect(
      await screen.findByText("Failed to save. Please try again."),
    ).toBeDefined();
  });
});
