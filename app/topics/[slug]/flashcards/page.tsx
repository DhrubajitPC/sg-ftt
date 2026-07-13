/**
 * app/topics/[slug]/flashcards/page.tsx
 *
 * Flashcard study page — server component that reads bundled flashcard
 * content at build and renders the FlashcardSession client component.
 *
 * States:
 *   - Loading: Handled by Next.js streaming — not needed in server component
 *   - Empty: "No Flashcards Yet" with back link when cards.length === 0
 *   - Error: Handled by Next.js error boundary — not explicit here
 *   - Has content: Renders FlashcardSession with cards; lastSession (prior
 *     review counts) is now a client-only Dexie concern, so it is not
 *     computed here — FlashcardSession defaults to the "studying" state.
 *
 * Uses params as Promise for Next.js 16 compatibility.
 */

import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FlashcardSession } from "@/components/flashcards/FlashcardSession";
import { getFlashcardSession } from "@/lib/content/flashcards";
import { getTopicBySlug, getTopicsWithCounts } from "@/lib/content/topics";

export function generateStaticParams() {
  return getTopicsWithCounts().map((t) => ({ slug: t.slug }));
}

export default async function FlashcardsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const topic = getTopicBySlug(slug);
  const cards = getFlashcardSession(slug);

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
          { label: "Flashcards" },
        ]}
      />

      <h1 className="text-3xl font-semibold text-zinc-950">Flashcards</h1>

      {cards.length === 0 ? (
        <div className="mt-16 text-center">
          <h2 className="text-xl font-semibold text-zinc-950">
            No Flashcards Yet
          </h2>
          <p className="mt-2 text-base text-zinc-500">
            This topic doesn&apos;t have any flashcards yet. Check back later.
          </p>
          <Link
            href={`/topics/${slug}`}
            className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
          >
            Back to {topic.name}
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <FlashcardSession cards={cards} />
        </div>
      )}
    </div>
  );
}
