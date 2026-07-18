import { Suspense } from "react";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuizSession } from "@/components/quiz/QuizSession";
import { getExamQuestions } from "@/lib/content/exam";

export default function BttExamPage() {
  const questions = getExamQuestions("btt");

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Basic Theory Test", href: "/btt" },
          { label: "Mock Exam" },
        ]}
      />
      <h1 className="mb-2 text-3xl font-semibold text-zinc-950">
        BTT Mock Exam
      </h1>
      <p className="mb-6 text-sm text-zinc-500">
        50 questions · 45 correct to pass · drawn from all BTT practice papers
      </p>
      <Suspense fallback={null}>
        <QuizSession questions={questions} topicSlug="btt-exam" />
      </Suspense>
    </div>
  );
}
