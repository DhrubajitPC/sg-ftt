// @vitest-environment jsdom

import { describe, it } from "vitest";

describe("FlashcardSession", () => {
  it.todo(
    "renders first card front initially with card counter 'Card 1 of N'",
  );

  it.todo("reveals back text and shows both mark buttons on card click");

  it.todo(
    "calls saveFlashcardMark and advances to next card when 'I Knew It' is clicked",
  );

  it.todo(
    "calls saveFlashcardMark and advances to next card when 'Didn't Know' is clicked",
  );

  it.todo(
    "shows SessionSummary after marking the last card, with known/unknown counts",
  );

  it.todo("displays error message when saveFlashcardMark fails");

  it.todo("shows ReturnState when lastSession prop is provided");

  it.todo("starts session when 'Study Again' is clicked from ReturnState");
});
