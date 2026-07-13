/**
 * components/learn/LearnNav.tsx
 *
 * Lightweight in-page section nav for the learn view. Links to #notes and
 * #questions with their counts. This is a study aid, not a primary action —
 * it uses the standard link treatment, never a Signal Blue button, so
 * "act here" primacy stays with the page's actual CTAs.
 */

export type LearnNavProps = {
  notesCount: number;
  questionsCount: number;
};

export function LearnNav({ notesCount, questionsCount }: LearnNavProps) {
  return (
    <nav
      aria-label="Section navigation"
      className="flex gap-6 border-y border-zinc-200 py-3 text-base"
    >
      <a href="#notes" className="text-primary hover:underline">
        Notes · {notesCount}
      </a>
      <a href="#questions" className="text-primary hover:underline">
        Questions · {questionsCount}
      </a>
    </nav>
  );
}
