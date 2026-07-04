/** Calculate quiz score — pure function, unit-testable. */
export function calculateScore(answers: { isCorrect: boolean }[]): {
  score: number;
  total: number;
} {
  const total = answers.length;
  const score = answers.filter((a) => a.isCorrect).length;
  return { score, total };
}
