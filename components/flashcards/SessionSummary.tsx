/**
 * components/flashcards/SessionSummary.tsx
 *
 * End-of-session results display rendered by FlashcardSession.
 * Shows known/unknown counts and a "Study Again" button.
 *
 * NOT a client component — it is a pure presentational component rendered
 * by the client parent FlashcardSession.
 *
 * Layout per UI-SPEC:
 *   - Heading "Session Complete" (text-xl font-semibold)
 *   - Body with known count in emerald-600, unknown count in zinc-950
 *   - "Study Again" button below at mt-12 gap
 */

import { Button } from "@/components/ui/button";

export type SessionSummaryProps = {
  total: number;
  knownCount: number;
  unknownCount: number;
  onStudyAgain: () => void;
};

export function SessionSummary({
  total,
  knownCount,
  unknownCount,
  onStudyAgain,
}: SessionSummaryProps) {
  return (
    <div className="text-center mt-12">
      <h2 className="text-xl font-semibold text-zinc-950">Session Complete</h2>
      <p className="text-base mt-2">
        You studied {total} cards —{" "}
        <span className="text-emerald-600 font-semibold">{knownCount}</span>{" "}
        known,{" "}
        <span className="text-zinc-950 font-semibold">{unknownCount}</span>{" "}
        unknown.
      </p>
      <Button variant="default" className="mt-12" onClick={onStudyAgain}>
        Study Again
      </Button>
    </div>
  );
}
