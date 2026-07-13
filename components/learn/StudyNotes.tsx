/**
 * components/learn/StudyNotes.tsx
 *
 * Renders a topic's flashcards as readable study notes for the learn view.
 * Purely presentational — no session/progress state, since this is a
 * read-only reference, not the flashcard review flow.
 */

import type { FlashcardNote } from "@/lib/db/queries/learn";

export type StudyNotesProps = {
  notes: FlashcardNote[];
};

export function StudyNotes({ notes }: StudyNotesProps) {
  if (notes.length === 0) {
    return (
      <div className="border border-zinc-200 rounded-xl px-4 py-6 text-center">
        <p className="text-base text-zinc-500">
          This topic doesn&apos;t have study notes yet. The full question
          reference below still covers everything you need.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {notes.map((note) => (
        <div
          key={note.id}
          className="border border-zinc-200 rounded-xl px-4 py-4"
        >
          <p className="text-base font-semibold text-zinc-950">{note.front}</p>
          <p className="mt-2 text-base text-zinc-700">{note.back}</p>
        </div>
      ))}
    </div>
  );
}
