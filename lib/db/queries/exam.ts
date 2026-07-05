import { inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { questionOptions, questions } from "@/lib/db/schema";

export type ExamQuestion = {
  id: number;
  slug: string;
  stem: string;
  imageRef: string | null;
  options: { id: number; letter: string; text: string; isCorrect: boolean }[];
};

export async function getExamQuestions(): Promise<ExamQuestion[]> {
  // Step 1: Pick 50 random question IDs
  const picked = await db
    .select({ id: questions.id })
    .from(questions)
    .orderBy(sql`RANDOM()`)
    .limit(50);

  const ids = picked.map((r) => r.id);
  if (ids.length === 0) return [];

  // Step 2: Fetch those questions with their options
  const qRows = await db
    .select({
      id: questions.id,
      slug: questions.slug,
      stem: questions.stem,
      imageRef: questions.imageRef,
    })
    .from(questions)
    .where(inArray(questions.id, ids));

  const oRows = await db
    .select({
      questionId: questionOptions.questionId,
      id: questionOptions.id,
      letter: questionOptions.letter,
      text: questionOptions.text,
      isCorrect: questionOptions.isCorrect,
    })
    .from(questionOptions)
    .where(inArray(questionOptions.questionId, ids));

  const oMap = new Map<number, ExamQuestion["options"]>();
  for (const r of oRows) {
    if (!oMap.has(r.questionId)) oMap.set(r.questionId, []);
    oMap.get(r.questionId)!.push({
      id: r.id,
      letter: r.letter,
      text: r.text,
      isCorrect: r.isCorrect,
    });
  }

  return qRows.map((q) => ({
    id: q.id,
    slug: q.slug,
    stem: q.stem,
    imageRef: q.imageRef,
    options: oMap.get(q.id) ?? [],
  }));
}
