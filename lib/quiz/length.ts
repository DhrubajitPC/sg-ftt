/**
 * lib/quiz/length.ts
 *
 * Pure domain helper resolving a quiz's question limit from a raw
 * `?length` search-param value.
 *
 * Threat model T-0i9-01: the `length` search param is attacker-controllable
 * input from the quiz route. resolveQuizLimit() only recognizes the exact
 * string "full" — every other value (unknown strings, empty string, arrays,
 * undefined) defensively falls back to DEFAULT_QUIZ_LENGTH. No user input
 * is interpolated into a query; it only selects between two fixed integer
 * limits.
 */

/** Default number of questions served by the quick quiz. */
export const DEFAULT_QUIZ_LENGTH = 10;

/**
 * Resolve the number of questions to fetch for a topic quiz.
 *
 * Maps the raw `length` search-param value to a question limit. Only the
 * exact string "full" requests the full topic bank (`questionCount`); every
 * other value — undefined, empty string, any other string, or an array
 * (Next.js may pass `string[]` for repeated query params) — defensively
 * falls back to {@link DEFAULT_QUIZ_LENGTH}. Never throws.
 *
 * @param lengthParam - The raw `length` search-param value from the quiz route.
 * @param questionCount - The topic's total question count.
 * @returns The number of questions to fetch: `questionCount` when
 *   `lengthParam` is exactly `"full"`, otherwise {@link DEFAULT_QUIZ_LENGTH}.
 */
export function resolveQuizLimit(
  lengthParam: string | string[] | undefined,
  questionCount: number,
): number {
  if (lengthParam === "full") {
    return questionCount;
  }

  return DEFAULT_QUIZ_LENGTH;
}
