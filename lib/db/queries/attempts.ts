import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  examAttemptAnswers,
  questionOptions,
  questions,
} from "@/lib/db/schema";

export type MistakeItem = {
  questionStem: string;
  selectedText: string;
  correctText: string;
};

export async function getAttemptMistakes(
  attemptId: number,
): Promise<MistakeItem[]> {
  // Step 1: Get wrong answers with question IDs
  const wrongAnswers = await db
    .select({
      questionId: examAttemptAnswers.questionId,
      questionStem: questions.stem,
      selectedText: questionOptions.text,
    })
    .from(examAttemptAnswers)
    .innerJoin(questions, eq(examAttemptAnswers.questionId, questions.id))
    .innerJoin(
      questionOptions,
      eq(examAttemptAnswers.selectedOptionId, questionOptions.id),
    )
    .where(
      and(
        eq(examAttemptAnswers.examAttemptId, attemptId),
        eq(examAttemptAnswers.isCorrect, false),
      ),
    );

  if (wrongAnswers.length === 0) return [];

  const questionIds = wrongAnswers.map((a) => a.questionId);

  // Step 2: Get correct options for those questions in one query
  const correctOptions = await db
    .select({ questionId: questions.id, correctText: questionOptions.text })
    .from(questions)
    .innerJoin(
      questionOptions,
      and(
        eq(questionOptions.questionId, questions.id),
        eq(questionOptions.isCorrect, true),
      ),
    )
    .where(inArray(questions.id, questionIds));

  const correctMap = new Map<number, string>();
  for (const r of correctOptions) correctMap.set(r.questionId, r.correctText);

  return wrongAnswers.map((a) => ({
    questionStem: a.questionStem,
    selectedText: a.selectedText,
    correctText: correctMap.get(a.questionId) ?? "",
  }));
}
