/**
 * components/flashcards/FlashcardCard.tsx
 *
 * Presentational flashcard component with front (question) and back (answer).
 * Rendered by the client component FlashcardSession — this is NOT a client
 * component itself.
 *
 * States:
 *   - Front visible: question text, cursor-pointer, hover/active press effects
 *   - Back visible (revealed): answer text, cursor-default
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
  return (
    <Card
      className="max-w-lg mx-auto border border-zinc-200 shadow-sm ring-0 bg-white cursor-pointer hover:shadow-md active:scale-[0.99] active:shadow-sm"
      onClick={revealed ? undefined : onReveal}
    >
      <CardContent className="px-6 py-8 min-h-[240px] sm:min-h-[280px] flex items-center justify-center text-center">
        {revealed ? (
          <p className="text-base text-zinc-950 cursor-default">{back}</p>
        ) : (
          <p className="text-base text-zinc-950">{front}</p>
        )}
      </CardContent>
    </Card>
  );
}
