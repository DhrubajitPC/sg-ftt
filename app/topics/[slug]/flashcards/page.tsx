/**
 * app/topics/[slug]/flashcards/page.tsx
 *
 * Flashcard study page — server component that fetches flashcard data and
 * renders the FlashcardSession client component.
 *
 * States:
 *   - Loading: Handled by Next.js streaming — not needed in server component
 *   - Empty: "No Flashcards Yet" with back link when cards.length === 0
 *   - Error: Handled by Next.js error boundary — not explicit here
 *   - Has content: Renders FlashcardSession with cards and lastSession data
 *
 * Uses params as Promise for Next.js 16 compatibility.
 */

import Link from "next/link";
import { notFound } from "next/navigation";

import { FlashcardSession } from "@/components/flashcards/FlashcardSession";
import {
  getFlashcardSession,
  getLastSessionSummary,
} from "@/lib/db/queries/flashcards";
import { getTopicBySlug } from "@/lib/db/queries/topics";

export default async function FlashcardsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Fetch topic, flashcards, and last session summary in parallel.
  const [topic, cards, lastSession] = await Promise.all([
    getTopicBySlug(slug),
    getFlashcardSession(slug),
    getLastSessionSummary(slug),
  ]);

  if (!topic) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      {/* Breadcrumb bar */}
      <nav className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          href="/"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Home
        </Link>
        {" / "}
        <Link
          href="/topics"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Topics
        </Link>
        {" / "}
        <span className="text-zinc-700 dark:text-zinc-300">{topic.name}</span>
        {" / "}
        <span>Flashcards</span>
      </nav>

      <h1 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
        Flashcards
      </h1>

      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
          <h2 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
            No Flashcards Yet
          </h2>
          <p className="mt-2 text-base text-zinc-500 dark:text-zinc-400">
            This topic doesn&apos;t have any flashcards yet. Check back later.
          </p>
          <Link
            href={`/topics/${slug}`}
            className="mt-4 text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            Back to {topic.name}
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <FlashcardSession cards={cards} lastSession={lastSession} />
        </div>
      )}
    </div>
  );
}
