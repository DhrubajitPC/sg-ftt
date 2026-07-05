import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { questionOptions, questions } from "@/lib/db/schema";

export type ExamQuestion = {
  id: number;
  slug: string;
  stem: string;
  options: { id: number; letter: string; text: string; isCorrect: boolean }[];
};

export async function getExamQuestions(): Promise<ExamQuestion[]> {
  const allRows = await db
    .select({
      qId: questions.id,
      qSlug: questions.slug,
      qStem: questions.stem,
      oId: questionOptions.id,
      oLetter: questionOptions.letter,
      oText: questionOptions.text,
      oIsCorrect: questionOptions.isCorrect,
    })
    .from(questions)
    .innerJoin(questionOptions, eq(questions.id, questionOptions.questionId))
    .orderBy(sql`RANDOM()`)
    .limit(150);

  const map = new Map<number, ExamQuestion>();
  for (const row of allRows) {
    if (map.size >= 50) break;
    if (!map.has(row.qId))
      map.set(row.qId, {
        id: row.qId,
        slug: row.qSlug,
        stem: row.qStem,
        options: [],
      });
    map.get(row.qId)!.options.push({
      id: row.oId,
      letter: row.oLetter,
      text: row.oText,
      isCorrect: row.oIsCorrect,
    });
  }
  return [...map.values()];
}
