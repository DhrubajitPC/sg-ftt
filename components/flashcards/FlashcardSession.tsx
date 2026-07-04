/**
 * components/flashcards/FlashcardSession.tsx
 *
 * Interactive flashcard study loop — the interactive heart of Phase 4.
 *
 * This is a "use client" component that manages:
 *   - Return state (last session summary when revisiting)
 *   - Active session (card index, front/back reveal, mark buttons)
 *   - Session summary (after all cards studied)
 *
 * State transitions per UI-SPEC:
 *   1. Front visible → 2. User taps → Back revealed + mark buttons appear
 *   3. User taps mark → Save via Server Action → Auto-advance to next card
 *   4. After last card → SessionSummary with known/unknown counts
 *
 * Mark buttons disabled during save (isPending from startTransition) to
 * prevent double-submits (threat model T-04-08).
 *
 * ReturnState is INLINE in this component (not a separate file) since it
 * renders conditionally based on studying state. SessionSummary is imported
 * as a separate component (Task 1) per UI-SPEC.
 */

"use client";

import { useState, useTransition } from "react";

import { FlashcardCard } from "@/components/flashcards/FlashcardCard";
import { SessionSummary } from "@/components/flashcards/SessionSummary";
import { Button } from "@/components/ui/button";
import { saveFlashcardMark } from "@/lib/actions/flashcards";
import type {
  FlashcardSessionCard,
  LastSessionSummary,
} from "@/lib/db/queries/flashcards";

export type FlashcardSessionProps = {
  cards: FlashcardSessionCard[];
  lastSession: LastSessionSummary | null;
};

export function FlashcardSession({
  cards,
  lastSession,
}: FlashcardSessionProps) {
  const [studying, setStudying] = useState(!lastSession);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [marks, setMarks] = useState<{ flashcardId: number; known: boolean }[]>(
    [],
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleMark = (known: boolean) => {
    const card = cards[currentIndex];
    if (!card || isPending) return;

    startTransition(async () => {
      setSaveError(null);
      const result = await saveFlashcardMark(card.id, known);

      if ("success" in result && result.success) {
        setMarks((prev) => [...prev, { flashcardId: card.id, known }]);
        setRevealed(false);
        setCurrentIndex((i) => i + 1);
      } else {
        setSaveError(
          "error" in result
            ? result.error
            : "Failed to save. Please try again.",
        );
      }
    });
  };

  // ---------------------------------------------------------------------------
  // Return state (revisit with prior session data)
  // ---------------------------------------------------------------------------

  if (!studying && lastSession) {
    return (
      <div className="text-center mt-12">
        <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
          Last Session
        </h2>
        <p className="text-base mt-2">
          You studied {lastSession.total} cards —{" "}
          <span className="text-emerald-600 font-semibold">
            {lastSession.knownCount}
          </span>{" "}
          known,{" "}
          <span className="text-zinc-950 dark:text-zinc-50 font-semibold">
            {lastSession.unknownCount}
          </span>{" "}
          unknown.
        </p>
        <Button
          variant="default"
          className="mt-12"
          onClick={() => {
            setStudying(true);
          }}
        >
          Study Again
        </Button>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Session complete — render summary
  // ---------------------------------------------------------------------------

  if (currentIndex >= cards.length) {
    const knownCount = marks.filter((m) => m.known).length;
    const unknownCount = marks.filter((m) => !m.known).length;

    return (
      <SessionSummary
        total={cards.length}
        knownCount={knownCount}
        unknownCount={unknownCount}
        onStudyAgain={() => {
          setCurrentIndex(0);
          setRevealed(false);
          setMarks([]);
          setSaveError(null);
        }}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Active session — render current card
  // ---------------------------------------------------------------------------

  const card = cards[currentIndex];

  return (
    <div>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center mb-4">
        Card {currentIndex + 1} of {cards.length}
      </p>

      <FlashcardCard
        front={card.front}
        back={card.back}
        revealed={revealed}
        onReveal={() => {
          setRevealed(true);
        }}
      />

      {revealed && (
        <div className="flex gap-2 justify-center mt-4">
          <Button
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() => {
              handleMark(true);
            }}
            disabled={isPending}
          >
            I Knew It
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              handleMark(false);
            }}
            disabled={isPending}
          >
            Didn&apos;t Know
          </Button>
        </div>
      )}

      {saveError && (
        <p
          className="mt-2 text-center text-sm text-red-600 dark:text-red-400"
          role="alert"
        >
          {saveError}
        </p>
      )}
    </div>
  );
}
