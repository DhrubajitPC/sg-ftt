/**
 * lib/actions/flashcards.ts
 *
 * Server Action for flashcard review persistence.
 *
 * Threat model:
 *   T-04-02 — flashcardId is validated as a positive integer before the DB
 *             insert. Invalid inputs produce an error object (never thrown).
 *   T-04-03 — The server-only guard on lib/db/client.ts prevents this module's
 *             DB credentials from being bundled on the client.
 *
 * Pitfall 5 (RESEARCH.md): This action NEVER throws — it always returns
 * { success: true } or { error: string }. Throwing would replace the
 * single-roundtrip RSC response with an error boundary in Next.js 16.
 */
"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db/client";
import { flashcardReviews } from "@/lib/db/schema";

/**
 * Save a flashcard review mark (known / unknown).
 *
 * Validates `flashcardId` as a positive integer before insertion.
 * Calls `refresh()` from next/cache on success so the current route's
 * RSC payload is re-rendered in the same roundtrip.
 *
 * @param flashcardId - The ID of the flashcard being reviewed.
 * @param isKnown - `true` if the learner knew the answer, `false` otherwise.
 * @returns `{ success: true }` on success, or `{ error: string }` on failure.
 */
export async function saveFlashcardMark(
  flashcardId: number,
  isKnown: boolean,
): Promise<{ success: true } | { error: string }> {
  // Validate flashcardId is a positive integer (T-04-02, ASVS V5).
  if (!Number.isInteger(flashcardId) || flashcardId <= 0) {
    return { error: "Invalid flashcard ID. Must be a positive integer." };
  }

  try {
    await db.insert(flashcardReviews).values({
      flashcardId,
      isKnown,
    });

    // Trigger a re-render of the current route's RSC payload.
    // This makes the updated review data visible to the user in the
    // same roundtrip (Next.js 16 Server Action model).
    refresh();

    return { success: true };
  } catch (err) {
    console.error("Failed to save flashcard mark:", {
      flashcardId,
      isKnown,
      error: err instanceof Error ? err.message : String(err),
    });

    return {
      error: "Failed to save flashcard mark. Please try again.",
    };
  }
}
