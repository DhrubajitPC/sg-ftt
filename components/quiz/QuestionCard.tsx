/**
 * components/quiz/QuestionCard.tsx
 *
 * Presentational quiz question component with option selection and
 * immediate green/red feedback per D-01 and D-02.
 *
 * States:
 *   - Default: all options selectable, cursor-pointer hover
 *   - Selected + correct: emerald-600 border, emerald-50 bg, Check icon
 *   - Selected + incorrect: red-600 border, red-50 bg, X icon
 *   - Disabled (unselected after selection): opacity-50 pointer-events-none
 */

"use client";

import { Check, X } from "lucide-react";

export type QuestionCardOption = {
  id: number;
  letter: string;
  text: string;
  isCorrect: boolean;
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
      <p className="text-base text-zinc-950 dark:text-zinc-50 mb-4">{stem}</p>

      {imageRef && (
        <div className="mb-4">
          <img
            src={`/questions/${imageRef}`}
            alt="Question reference visual"
            className="max-w-full h-auto rounded-lg border border-zinc-200"
          />
        </div>
      )}

      <div className="flex flex-col gap-3">
        {options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const showFeedback = selectedOptionId !== null;

          // Determine state classes
          let containerClasses =
            "flex items-center gap-3 w-full rounded-lg border px-4 py-3 transition-colors";

          if (showFeedback && isSelected) {
            // The selected option gets either correct or incorrect styling
            if (option.isCorrect) {
              containerClasses +=
                " border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-950";
            } else {
              containerClasses +=
                " border-red-600 bg-red-50 dark:border-red-400 dark:bg-red-950";
            }
          } else if (showFeedback && !isSelected) {
            // Unselected options after selection are dimmed
            containerClasses +=
              " border-zinc-200 dark:border-zinc-800 opacity-50 pointer-events-none";
          } else {
            // Default — no selection made yet
            containerClasses +=
              " border-zinc-200 bg-white dark:bg-zinc-950 dark:border-zinc-800 cursor-pointer hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none";
          }

          // Letter badge classes
          let badgeClasses =
            "flex-shrink-0 h-6 w-6 rounded-full text-xs font-semibold flex items-center justify-center";

          if (showFeedback && isSelected) {
            if (option.isCorrect) {
              badgeClasses += " bg-emerald-600 text-white";
            } else {
              badgeClasses += " bg-red-600 text-white";
            }
          } else {
            badgeClasses +=
              " bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400";
          }

          // Option text classes
          let textClasses = "flex-1 text-base text-left";

          if (showFeedback && isSelected) {
            if (option.isCorrect) {
              textClasses += " text-emerald-700 dark:text-emerald-300";
            } else {
              textClasses += " text-red-700 dark:text-red-300";
            }
          } else {
            textClasses += " text-zinc-950 dark:text-zinc-50";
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

              <span className={textClasses}>{option.text}</span>

              {showFeedback && isSelected && option.isCorrect && (
                <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
              )}

              {showFeedback && isSelected && !option.isCorrect && (
                <X className="h-4 w-4 text-red-600 flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
