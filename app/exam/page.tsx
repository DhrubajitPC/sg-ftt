import Link from "next/link";
import { Suspense } from "react";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuizSession } from "@/components/quiz/QuizSession";
import { getExamQuestions } from "@/lib/content/exam";

export default function ExamPage() {
  const questions = getExamQuestions();

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Mock Exam" }]}
      />
      {questions.length === 0 ? (
        <div className="mt-16 text-center">
          <h2 className="text-xl font-semibold text-zinc-950">
            No Questions Available
          </h2>
          <p className="mt-2 text-base text-zinc-500">
            The question bank is empty.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
          >
            Back to Home
          </Link>
        </div>
      ) : (
        <>
          <h1 className="mb-2 text-3xl font-semibold text-zinc-950">
            Mock Theory Exam
          </h1>
          <p className="mb-6 text-sm text-zinc-500">
            50 questions · 45 correct to pass · drawn from all topics
          </p>
          {/* useSearchParams (inside QuizSession) requires a Suspense
              boundary under static export — see next docs/use-search-params
              "Missing Suspense boundary with useSearchParams" build error. */}
          <Suspense fallback={null}>
            <QuizSession questions={questions} topicSlug="exam" />
          </Suspense>
        </>
      )}
    </div>
  );
}
