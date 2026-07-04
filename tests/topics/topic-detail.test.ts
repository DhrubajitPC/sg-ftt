// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("Topic Detail Page", () => {
  it.todo("renders topic name, description, flashcard count, question count");

  it.todo("renders not-found for invalid slug");

  it.todo(
    "CTA links point to /topics/[slug]/flashcards and /topics/[slug]/quiz",
  );
});
