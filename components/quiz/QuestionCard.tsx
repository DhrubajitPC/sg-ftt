/**
 * components/quiz/QuestionCard.tsx
 *
 * Presentational quiz question component with option selection and
 * immediate green/red feedback per D-01 and D-02.
 *
 * States (while feedback is showing, i.e. an option has been selected):
 *   - Correct option: ALWAYS emerald-600 border, emerald-50 bg, Check icon —
 *     whether or not it was the option the learner picked. This reveals the
 *     right answer even after a wrong pick.
 *   - The learner's wrong pick: red-600 border, red-50 bg, X icon.
 *   - Every other option (neither the pick nor correct): opacity-50
 *     pointer-events-none.
 *   - Before any selection: all options selectable, cursor-pointer hover.
 */

"use client";

import { Check, X } from "lucide-react";
import { questionImageSrc } from "@/lib/content/basePath";

export type QuestionCardOption = {
  id: number;
  letter: string;
  text: string;
  isCorrect: boolean;
  imageRef: string | null;
};

export type QuestionCardProps = {
  stem: string;
  imageRef?: string | null;
  options: QuestionCardOption[];
  selectedOptionId: number | null;
  onSelect: (optionId: number) => void;
  disabled: boolean;
};

export function QuestionCard({
  stem,
  imageRef,
  options,
  selectedOptionId,
  onSelect,
  disabled,
}: QuestionCardProps) {
  return (
    <div className="w-full">
      <p className="text-base text-zinc-950 mb-4">{stem}</p>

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
          const isSelected = selectedOptionId === option.id;
          const showFeedback = selectedOptionId !== null;

          // Verdict this option should render. The correct option always
          // shows the emerald verdict once feedback is active — regardless
          // of whether it's the option the learner selected — so a wrong
          // pick still reveals the right answer.
          const showsCorrectVerdict = showFeedback && option.isCorrect;
          const showsIncorrectVerdict =
            showFeedback && isSelected && !option.isCorrect;
          const isDimmed =
            showFeedback && !showsCorrectVerdict && !showsIncorrectVerdict;

          // Determine state classes
          let containerClasses =
            "flex items-center gap-3 w-full rounded-lg border px-4 py-3 transition-colors";

          if (showsCorrectVerdict) {
            containerClasses += " border-emerald-600 bg-emerald-50";
          } else if (showsIncorrectVerdict) {
            containerClasses += " border-red-600 bg-red-50";
          } else if (isDimmed) {
            containerClasses +=
              " border-zinc-200 opacity-50 pointer-events-none";
          } else {
            // Default — no selection made yet
            containerClasses +=
              " border-zinc-200 bg-white cursor-pointer hover:border-zinc-300 hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none";
          }

          // Letter badge classes
          let badgeClasses =
            "flex-shrink-0 h-6 w-6 rounded-full text-xs font-semibold flex items-center justify-center";

          if (showsCorrectVerdict) {
            badgeClasses += " bg-emerald-600 text-white";
          } else if (showsIncorrectVerdict) {
            badgeClasses += " bg-red-600 text-white";
          } else {
            badgeClasses += " bg-zinc-100 text-zinc-600";
          }

          // Option text classes
          let textClasses = "flex-1 text-base text-left";

          if (showsCorrectVerdict) {
            textClasses += " text-emerald-700";
          } else if (showsIncorrectVerdict) {
            textClasses += " text-red-700";
          } else {
            textClasses += " text-zinc-950";
          }

          return (
            <button
              key={option.id}
              type="button"
              className={containerClasses}
              onClick={() => {
                if (!disabled && !showFeedback) {
                  onSelect(option.id);
                }
              }}
              disabled={disabled}
              aria-label={`Option ${option.letter}: ${option.text}`}
            >
              <span className={badgeClasses}>{option.letter}</span>

              <span className={textClasses}>
                {option.imageRef && (
                  <img
                    src={questionImageSrc(option.imageRef)}
                    alt={`Reference visual for option ${option.letter}`}
                    className="mb-2 h-auto max-h-20 max-w-40 rounded border border-zinc-200 bg-white"
                  />
                )}
                {option.text}
              </span>

              {showsCorrectVerdict && (
                <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
              )}

              {showsIncorrectVerdict && (
                <X className="h-4 w-4 text-red-600 flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
