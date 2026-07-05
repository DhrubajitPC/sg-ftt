import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { examAttemptAnswers, questions, topics } from "@/lib/db/schema";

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

export async function getProgressStats(): Promise<ProgressStats> {
  const rows = await db
    .select({
      topicSlug: topics.slug,
      topicName: topics.name,
      isCorrect: examAttemptAnswers.isCorrect,
    })
    .from(examAttemptAnswers)
    .innerJoin(questions, eq(examAttemptAnswers.questionId, questions.id))
    .innerJoin(topics, eq(questions.topicId, topics.id));

  const map = new Map<
    string,
    { name: string; total: number; correct: number }
  >();
  let totalQ = 0,
    totalC = 0;
  for (const r of rows) {
    totalQ++;
    if (r.isCorrect) totalC++;
    const s = map.get(r.topicSlug) ?? {
      name: r.topicName,
      total: 0,
      correct: 0,
    };
    s.total++;
    if (r.isCorrect) s.correct++;
    map.set(r.topicSlug, s);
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
