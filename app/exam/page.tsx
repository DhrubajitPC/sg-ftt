import Link from "next/link";
import { QuizSession } from "@/components/quiz/QuizSession";
import { getExamQuestions } from "@/lib/db/queries/exam";

export default async function ExamPage() {
  const questions = await getExamQuestions();
  if (questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <h2 className="text-xl font-semibold text-zinc-950">
          No Questions Available
        </h2>
        <p className="mt-2 text-base text-zinc-500">
          The question bank is empty.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-sm text-blue-600 hover:underline"
        >
          Back to Home
        </Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6 text-sm text-zinc-500">
        <Link href="/" className="hover:text-zinc-700">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900 font-medium">Mock Exam</span>
      </nav>
      <h1 className="text-2xl font-semibold text-zinc-950 mb-2">
        Mock Theory Exam
      </h1>
      <p className="text-sm text-zinc-500 mb-6">
        50 questions · 45 correct to pass · Random from all topics
      </p>
      <QuizSession questions={questions} topicSlug="exam" />
    </div>
  );
}
