/**
 * components/learn/AnswerReference.tsx
 *
 * Static, read-only Q&A reference item for the topic-wise learn view.
 * Unlike QuestionCard (interactive, "use client", driven by a learner
 * selection), this component always reveals the correct answer — it is a
 * study reference, not a graded attempt — so it can be a server component.
 *
 * States:
 *   - Correct option: emerald-600 border, emerald-50 bg, Check icon, emerald
 *     text — the Go Green verdict, matching QuestionCard's revealed-correct
 *     styling so the two surfaces read identically.
 *   - Every other option: neutral resting style (zinc border/text) — never
 *     dimmed and never red, since there is no wrong "pick" to mark here.
 */

import { Check } from "lucide-react";
import { questionImageSrc } from "@/lib/content/basePath";
import type { QuizOption } from "@/lib/content/types";

export type AnswerReferenceProps = {
  stem: string;
  imageRef?: string | null;
  options: QuizOption[];
  index?: number;
};

export function AnswerReference({
  stem,
  imageRef,
  options,
  index,
}: AnswerReferenceProps) {
  return (
    <div className="w-full border-b border-zinc-200 py-6 last:border-b-0">
      <p className="text-base text-zinc-950 mb-4">
        {typeof index === "number" && (
          <span className="text-zinc-500">{index + 1}. </span>
        )}
        {stem}
      </p>

      {imageRef && (
        <div className="mb-4">
          <img
            src={questionImageSrc(imageRef)}
            alt="Question reference visual"
            className="max-w-full h-auto rounded-lg border border-zinc-200"
          />
        </div>
      )}

      <div className="flex flex-col gap-3">
        {options.map((option) => {
          let containerClasses =
            "flex items-center gap-3 w-full rounded-lg border px-4 py-3";
          let badgeClasses =
            "flex-shrink-0 h-6 w-6 rounded-full text-xs font-semibold flex items-center justify-center";
          let textClasses = "flex-1 text-base text-left";

          if (option.isCorrect) {
            containerClasses += " border-emerald-600 bg-emerald-50";
            badgeClasses += " bg-emerald-600 text-white";
            textClasses += " text-emerald-700";
          } else {
            containerClasses += " border-zinc-200 bg-white";
            badgeClasses += " bg-zinc-100 text-zinc-600";
            textClasses += " text-zinc-950";
          }

          return (
            <div key={option.id} className={containerClasses}>
              <span className={badgeClasses}>{option.letter}</span>

              <span className={textClasses}>{option.text}</span>

              {option.isCorrect && (
                <span className="flex-shrink-0 inline-flex items-center gap-1 text-emerald-700">
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-medium">Correct</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
