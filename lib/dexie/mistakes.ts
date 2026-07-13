/**
 * lib/dexie/mistakes.ts
 *
 * Pure resolution logic for mistake-review UI — ports lib/db/queries/
 * attempts.ts's getAttemptMistakes to resolve against the bundled content
 * layer instead of a SQL join. No Dexie access needed: every wrong answer
 * already carries its questionSlug and selectedOptionLetter, and both the
 * question stem and the correct/selected option text are pure lookups
 * against lib/content/*.
 */

import { findQuestionBySlug } from "@/lib/content/_seed";
import type { MistakeItem } from "@/lib/content/types";
import type { AttemptAnswer } from "@/lib/dexie/db";

/**
 * Resolve the wrong answers in a flat list of attempt answers into
 * renderable MistakeItem rows (question stem, selected text, correct text).
 */
export function computeMistakes(answers: AttemptAnswer[]): MistakeItem[] {
  const mistakes: MistakeItem[] = [];

  for (const answer of answers) {
    if (answer.isCorrect) continue;

    const question = findQuestionBySlug(answer.questionSlug);
    if (!question) continue;

    const selectedOption = question.options.find(
      (o) => o.letter === answer.selectedOptionLetter,
    );
    const correctOption = question.options.find((o) => o.isCorrect);

    mistakes.push({
      questionStem: question.stem,
      selectedText: selectedOption?.text ?? "",
      correctText: correctOption?.text ?? "",
    });
  }

  return mistakes;
}
