/**
 * components/flashcards/FlashcardCard.tsx
 *
 * Presentational flashcard component with front (question) and back (answer).
 * Rendered by the client component FlashcardSession — this is NOT a client
 * component itself.
 *
 * States:
 *   - Front visible: rendered as a real <button> (keyboard + screen-reader
 *     reachable) with hover/active press effects
 *   - Back visible (revealed): static card, cursor-default
 *
 * No mark buttons — they live in FlashcardSession below the card (per UI-SPEC).
 * No flip animation in V1 — instant reveal per UI-SPEC.
 */

import { Card, CardContent } from "@/components/ui/card";

export type FlashcardCardProps = {
  front: string;
  back: string;
  revealed: boolean;
  onReveal: () => void;
};

export function FlashcardCard({
  front,
  back,
  revealed,
  onReveal,
}: FlashcardCardProps) {
  if (revealed) {
    return (
      <Card className="max-w-lg mx-auto border border-zinc-200 shadow-sm ring-0 bg-white">
        <CardContent className="px-6 py-8 min-h-[240px] sm:min-h-[280px] flex items-center justify-center text-center">
          <p className="text-base text-zinc-950">{back}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <button
      type="button"
      onClick={onReveal}
      className="mx-auto block w-full max-w-lg cursor-pointer rounded-xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md active:scale-[0.99] active:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="flex min-h-[240px] items-center justify-center px-6 py-8 text-center sm:min-h-[280px]">
        <span className="text-base text-zinc-950">{front}</span>
      </span>
      <span className="sr-only">Select to reveal the answer</span>
    </button>
  );
}
