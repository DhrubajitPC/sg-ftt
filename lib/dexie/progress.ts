/**
 * lib/dexie/progress.ts
 *
 * Pure aggregation logic for the progress page — ports lib/db/queries/
 * progress.ts's getProgressStats to work over Dexie AttemptAnswer rows
 * joined against the bundled content layer instead of a SQL join. This is
 * a PURE function (no Dexie access) so it is callable from tests and from
 * the page after a useLiveQuery read, honoring the domain-boundary rule
 * (aggregation stays in lib/, not inline in the page).
 */

import { questionTopicSlug } from "@/lib/content/_seed";
import { getTopicBySlug } from "@/lib/content/topics";
import type { AttemptAnswer } from "@/lib/dexie/db";

export type TopicStat = {
  slug: string;
  name: string;
  total: number;
  correct: number;
  accuracy: number;
};

export type ProgressStats = {
  totalQuizzes: number;
  totalQuestions: number;
  totalCorrect: number;
  topicStats: TopicStat[];
};

/**
 * Aggregate per-topic accuracy from a flat list of attempt answers.
 * Sorts topics weakest-first, matching the prior DB-backed behavior.
 */
export function computeProgressStats(answers: AttemptAnswer[]): ProgressStats {
  const map = new Map<
    string,
    { name: string; total: number; correct: number }
  >();
  let totalQ = 0;
  let totalC = 0;

  for (const answer of answers) {
    const topicSlug = questionTopicSlug(answer.questionSlug);
    if (!topicSlug) continue;

    const topic = getTopicBySlug(topicSlug);
    if (!topic) continue;

    totalQ++;
    if (answer.isCorrect) totalC++;

    const stat = map.get(topicSlug) ?? {
      name: topic.name,
      total: 0,
      correct: 0,
    };
    stat.total++;
    if (answer.isCorrect) stat.correct++;
    map.set(topicSlug, stat);
  }

  const topicStats: TopicStat[] = [...map.entries()]
    .map(([slug, s]) => ({
      slug,
      name: s.name,
      total: s.total,
      correct: s.correct,
      accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy); // weakest first

  return {
    totalQuizzes: 0,
    totalQuestions: totalQ,
    totalCorrect: totalC,
    topicStats,
  };
}
