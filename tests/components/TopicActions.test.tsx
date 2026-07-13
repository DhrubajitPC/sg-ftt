// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopicActions } from "@/components/topics/TopicActions";

describe("TopicActions", () => {
  it("renders all four CTAs with correct hrefs when questionCount is large", () => {
    render(<TopicActions slug="road-signs" questionCount={50} />);

    const studyFlashcards = screen.getByRole("button", {
      name: /Study Flashcards/i,
    });
    expect(studyFlashcards).toHaveAttribute(
      "href",
      "/topics/road-signs/flashcards",
    );

    const studyNotes = screen.getByRole("button", { name: /Study notes/i });
    expect(studyNotes).toHaveAttribute("href", "/topics/road-signs/learn");

    const takeQuiz = screen.getByRole("button", { name: /Take Quiz/i });
    expect(takeQuiz).toHaveAttribute("href", "/topics/road-signs/quiz");

    const fullQuiz = screen.getByRole("button", { name: /Full quiz/i });
    expect(fullQuiz).toHaveAttribute(
      "href",
      "/topics/road-signs/quiz?length=full",
    );
  });

  it("omits the Full-quiz CTA when questionCount is 10 or fewer", () => {
    render(<TopicActions slug="road-signs" questionCount={10} />);

    expect(screen.queryByRole("button", { name: /Full quiz/i })).toBeNull();
  });

  it("gives each CTA link full-width and >=44px tap-target classes on mobile", () => {
    render(<TopicActions slug="road-signs" questionCount={50} />);

    const links = [
      screen.getByRole("button", { name: /Study Flashcards/i }),
      screen.getByRole("button", { name: /Study notes/i }),
      screen.getByRole("button", { name: /Take Quiz/i }),
      screen.getByRole("button", { name: /Full quiz/i }),
    ];

    for (const link of links) {
      expect(link.className).toContain("w-full");
      expect(link.className).toContain("min-h-11");
      expect(link.className).toContain("sm:w-auto");
    }
  });

  it("stacks CTAs vertically on mobile and reverts to a row at sm+", () => {
    render(<TopicActions slug="road-signs" questionCount={50} />);

    const link = screen.getByRole("button", { name: /Take Quiz/i });
    const container = link.parentElement;

    expect(container?.className).toContain("flex-col");
    expect(container?.className).toContain("sm:flex-row");
  });
});
