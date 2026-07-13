/**
 * app/topics/[slug]/learn/page.tsx
 *
 * Topic-wise learn page — a read-only study view gathering all of a topic's
 * learning content in one scroll: flashcard content as study notes first,
 * then the full question bank as a Q&A reference with correct answers
 * marked. No persistence, scoring, or progress changes — domain logic lives
 * in lib/db/queries/learn.ts, out of this route component.
 *
 * Uses params as Promise for Next.js 16 compatibility.
 */

import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AnswerReference } from "@/components/learn/AnswerReference";
import { LearnNav } from "@/components/learn/LearnNav";
import { StudyNotes } from "@/components/learn/StudyNotes";
import {
  getTopicFlashcardNotes,
  getTopicQuestionReference,
} from "@/lib/content/learn";
import { getTopicBySlug, getTopicsWithCounts } from "@/lib/content/topics";

export function generateStaticParams() {
  return getTopicsWithCounts().map((t) => ({ slug: t.slug }));
}

export default async function LearnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const topic = getTopicBySlug(slug);
  const notes = getTopicFlashcardNotes(slug);
  const questions = getTopicQuestionReference(slug);

  if (!topic) {
    notFound();
  }

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Topics", href: "/topics" },
          { label: topic.name, href: `/topics/${slug}` },
          { label: "Learn" },
        ]}
      />

      <h1 className="text-3xl font-semibold text-zinc-950 text-balance">
        {topic.name}
      </h1>

      <div className="mt-6">
        <LearnNav notesCount={notes.length} questionsCount={questions.length} />
      </div>

      <section id="notes" className="mt-8">
        <h2 className="text-xl font-semibold text-zinc-950">Notes</h2>
        <div className="mt-4">
          <StudyNotes notes={notes} />
        </div>
      </section>

      <section id="questions" className="mt-12">
        <h2 className="text-xl font-semibold text-zinc-950">Questions</h2>
        <div className="mt-4">
          {questions.map((question, index) => (
            <AnswerReference
              key={question.id}
              stem={question.stem}
              imageRef={question.imageRef}
              options={question.options}
              index={index}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
