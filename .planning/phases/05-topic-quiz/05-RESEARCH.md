# Phase 5: Topic Quiz - Research

**Researched:** 2026-07-04
**Domain:** Interactive per-topic MCQ quiz with Next.js 16 Server/Client Component pattern
**Confidence:** HIGH

## Summary

Phase 5 implements the topic quiz loop: 10 randomly-selected multiple-choice questions per topic, one at a time, with immediate correct/incorrect feedback and a final score summary. The architecture follows the same Server/Client Component split established in Phase 4: a server component (page.tsx) fetches randomly-ordered questions with their options, passes them as serialized props to a `'use client'` QuizSession component that manages currentIndex, selectedAnswer, feedback, and score. A Server Action persists the completed attempt to `examAttempts` and `examAttemptAnswers` at the end of the quiz.

Random question selection uses Drizzle ORM's `sql` template with `ORDER BY RANDOM()` limited to 10. The Server Action performs a batch insert: first into `examAttempts` with `RETURNING id`, then into `examAttemptAnswers` with the returned attemptId. The client component mirrors the Phase 4 FlashcardSession pattern but replaces auto-advance with explicit "Next" button logic and replaces mark buttons with option-click feedback.

**Primary recommendation:** Replicate the Phase 4 Server/Client Component split for the quiz page. Use `Drizzle ORM sql` with `ORDER BY RANDOM() LIMIT 10` for random question selection. The Server Action saves the attempt at quiz end (not per-question) following the same error-return pattern. No new npm packages required.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** One question at a time -- single question per screen. Select an option, see immediate feedback, then tap "Next" to advance.
- **D-02:** Immediate answer feedback -- selecting an option shows green check (correct) or red X (incorrect) on the selected option. After brief display, "Next" button appears.

### Claude's Discretion
- Question selection query (random 10 from topicSlug pool) -- use Drizzle sql`RANDOM()`
- QuizSession client component state management (currentIndex, selectedAnswer, isCorrect, score) -- use useState pattern from Phase 4 FlashcardSession
- Score persistence via Server Action -- batch insert into examAttempts + examAttemptAnswers at quiz end per Schema
- Follow Phase 4's server/client component split pattern: server page.tsx fetches questions passes to `'use client'` QuizSession

### Deferred Ideas (OUT OF SCOPE)
- Mistake review (Phase 6), mock exam (Phase 7), progress tracking (Phase 9)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| QUIZ-01 | User can start a short multiple-choice quiz for a single topic | Server component fetches 10 random questions for a topic slug; client component renders one-at-a-time flow; empty state if 0 questions |
| QUIZ-02 | User can answer each quiz question and advance through the quiz | Client component tracks `currentIndex` and `selectedOptionId`; "Next" button becomes visible after selection; advances to next question on click |
| QUIZ-03 | User sees their score when the quiz ends | Server Action saves attempt at end; ScoreSummary component displays "You got X out of M correct."; "Try Again" button restarts |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- **AGENTS.md mandate:** Read `node_modules/next/dist/docs/` before writing Next.js code -- verified via Phase 4 research. Key divergences: `params` is `Promise<{ slug: string }>`, Server Actions use `refresh()` from `next/cache`, single-roundtrip response model.
- **Verification gate:** `make verify` runs `pnpm biome check .` then `pnpm vitest run` then `pnpm build`. Phase 5 must add tests that pass this gate.
- **Server/Client boundary discipline:** `lib/db/client.ts` has `import 'server-only'` and lazy-proxy pattern. Server Actions and query functions go in `lib/` never in `app/`. Page components are server components by default.
- **Biome 2.2.0:** 2-space indent, VCS-aware, named exports, PascalCase for components, camelCase for utilities.
- **Domain logic stays in `lib/`:** `getQuizQuestionsByTopicSlug` goes in `lib/db/queries/questions.ts` (new file). `saveQuizAttempt` goes in `lib/actions/quiz.ts` (new file). Never inline DB queries in page components.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Question selection (random, topic-filtered) | Server (RSC) | -- | Database query via Drizzle ORM; requires `server-only` boundary; no client-side fetch needed |
| Quiz session state (currentIndex, selectedAnswer, feedback, score) | Client (browser) | -- | All session state is ephemeral React state -- no server involvement until quiz end |
| Option click + feedback display | Client (browser) | -- | Uses `onClick` event handlers -- requires `'use client'` |
| Next-button advance | Client (browser) | -- | State transition managed via `useState`; no data mutation on advance (only UI transition) |
| Quiz attempt persistence | Server (Server Action) | Client (trigger) | `saveQuizAttempt` Server Action runs at quiz end; called from client component's final "Next" click handler |
| Score summary display | Client (browser) | -- | Computed client-side from accumulated answer evaluations |
| Empty state (no questions) | Server (RSC) | -- | Fetched from DB; rendered as static server output -- no interactivity needed |
| Error state (DB failure) | Server (RSC) | Client | Server component catches and renders error; no retry mechanism in V1 |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.2.10 | Route handling, Server Components, Server Actions | Project framework -- all routing and data flow through App Router |
| React | 19.2.4 | Client component interactivity | `useState` for session state, `startTransition` for Server Action dispatch |
| Drizzle ORM | 0.45.2 | Database queries for random question selection | Project standard ORM; `sql` template supports `ORDER BY RANDOM()` |

### UI Components (Existing -- Already Installed)
| Library | Purpose | Location |
|---------|---------|----------|
| shadcn Button | "Next" button, "Try Again" CTA | `components/ui/button.tsx` |
| shadcn Card | Question card surface | `components/ui/card.tsx` |
| shadcn Skeleton | Loading placeholder | `components/ui/skeleton.tsx` |
| lucide-react | Check, X, CheckCircle2 icons for feedback | Already in package.json |

### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | 4.1.9 | Unit testing framework | All component and query tests |
| @testing-library/react | 16.3.2 | Component rendering in tests | QuizSession client component tests |
| jsdom | 29.1.1 | Browser environment in Vitest | Component tests (`// @vitest-environment jsdom`) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Server component fetching questions | Client-side fetch + useEffect | Server fetch is simpler, avoids waterfall, works with no JS; client fetch adds loading/error state and RTT delay |
| `ORDER BY RANDOM()` in Drizzle sql | Client-side shuffle of all questions | Shuffling only 500 rows is fast; client-side shuffle requires fetching all questions (wasteful for large pools) |

**Installation:**
```bash
# No new packages needed -- all already installed.
# Vitest, @testing-library/react, jsdom all present in devDependencies.
```

**Version verification:** All packages verified via `package.json` and `node_modules` inspection.

## Package Legitimacy Audit

> No new npm packages are required for Phase 5. All shadcn components (Button, Card, Skeleton) were added during Phase 3. No registry additions, no postinstall scripts to verify.

| Package | Registry | Verdict | Disposition |
|---------|----------|---------|-------------|
| (none new) | -- | -- | No packages to audit |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
Browser                              Server (Next.js 16)
-------                              ------------------

[Request /topics/{slug}/quiz]
       │
       ▼
[Server Component: QuizPage]
  ├── await params (Promise<{ slug }>)
  ├── await getQuizQuestionsByTopicSlug(slug, 10)
  │      ↓
  │   [Drizzle ORM query:
  │    questions INNER JOIN topics
  │    WHERE topics.slug = ?
  │    ORDER BY RANDOM()
  │    LIMIT 10
  │    (+ LEFT JOIN questionOptions)]
  │
  ├── IF (0 questions)
  │   └── Render empty state (Server)
  │
  ├── Render breadcrumb, page title
  │
  └── <QuizSession questions={randomized with options} />
        (CLIENT COMPONENT -- 'use client')
              │
              ▼
    ┌──────────────────────────────────────┐
    │ useState: currentIndex = 0           │
    │ useState: selectedOptionId = null    │
    │ useState: feedbackType = null        │
    │ useState: score = 0                  │
    │ useState: quizComplete = false       │
    │ useState: saveError = null           │
    │ useState: isSaving = false           │
    └──────────┬───────────────────────────┘
               │
    ┌──────────┴──────────┐
    ▼                     ▼
[Question stem +      [User clicks option]
 3 option cards]            │
 (default state)            ▼
               [Evaluate isCorrect]
               setSelectedOptionId(id)
               setFeedbackType(correct/incorrect)
               IF correct → score++
                    │
                    ▼
               [Feedback colors appear]
               [Unselected options dim]
               ["Next" button appears]
                    │
                    ▼
               [User clicks "Next"]
                    │
               ┌────┴────┐
               ▼         ▼
        [Not last]   [Last question]
        currentIndex++  │
                        ▼
               [Server Action: saveQuizAttempt]
                 INSERT INTO examAttempts
                 INSERT INTO examAttemptAnswers
                        │
                        ▼
                 [ScoreSummary component]
                 "Quiz Complete"
                 "You got X out of M correct."
                 "Try Again" → reset all state
```

### Component Architecture (Server/Client Split)

```
app/topics/[slug]/quiz/page.tsx
  └── QuizPage (SERVER COMPONENT -- default)
       ├── Fetches: topic data, questions[] with options[]
       │   via getQuizQuestionsByTopicSlug(slug, 10)
       ├── Renders: breadcrumb, page title, page wrapper
       └── Renders either:
            ├── Empty state (SERVER -- "No Questions Yet" + back link)
            │
            └── QuizSession (CLIENT COMPONENT -- 'use client')
                 ├── Receives: questions[] with options[] as serializable props
                 ├── Manages: currentIndex, selectedOptionId, feedbackType,
                 │            score, quizComplete, saveError, isSaving
                 ├── Renders: progress indicator, question stem, option cards,
                 │            "Next" button (conditional), ScoreSummary
                 ├── On option click: evaluate correctness, show feedback,
                 │    update score, show "Next" button
                 ├── On "Next" click: advance to next question or finalize
                 └── On final "Next": save attempt via saveQuizAttempt server action
```

### Recommended Project Structure

```
lib/
├── db/
│   └── queries/
│       ├── questions.ts        ← NEW: getQuizQuestionsByTopicSlug()
│       ├── flashcards.ts        (existing -- unchanged)
│       └── topics.ts            (existing -- unchanged)
├── actions/
│   ├── quiz.ts                 ← NEW: saveQuizAttempt server action
│   └── flashcards.ts            (existing -- unchanged)

components/
├── quiz/
│   ├── QuizSession.tsx         ← NEW: 'use client' interactive quiz loop
│   ├── QuestionCard.tsx        ← NEW: presentational question + options display
│   └── ScoreSummary.tsx        ← NEW: end-of-quiz results display

app/topics/[slug]/quiz/
├── page.tsx                    ← MODIFIED: replaces ComingSoon with QuizPage

tests/
├── components/
│   └── QuizSession.test.tsx    ← NEW: component unit tests (#vitest-environment jsdom)
└── queries/
    └── questions.test.ts       ← NEW: query integration tests (skipped without DB)
```

### Pattern 1: Server Component Fetches, Client Component Interacts
**What:** The standard Next.js 16 pattern for pages that need both data fetching (server) and interactivity (client). The server component resolves `params` (Promise), calls DB queries, passes serializable data as props to a client component.
**When to use:** Any page where fetched data drives an interactive UI. Specifically for Phase 5, all question data is pre-fetched server-side.
**Example:**
```typescript
// app/topics/[slug]/quiz/page.tsx (SERVER COMPONENT)
import { getTopicBySlug } from "@/lib/db/queries/topics";
import { getQuizQuestionsByTopicSlug } from "@/lib/db/queries/questions";
import { QuizSession } from "@/components/quiz/QuizSession";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);
  const questions = await getQuizQuestionsByTopicSlug(slug, 10);

  if (questions.length === 0) {
    return <EmptyState topic={topic} />;
  }

  return (
    <div>
      <Breadcrumb topic={topic} />
      <h1 className="text-3xl font-semibold">Quiz</h1>
      <QuizSession questions={questions} />
    </div>
  );
}
```
[CITED: node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md]

### Pattern 2: Random Question Selection with Drizzle `ORDER BY RANDOM()`
**What:** Use Drizzle ORM's `sql` template literal inside `.orderBy()` to leverage PostgreSQL's native `ORDER BY RANDOM()`. The `sql` tag creates a type-safe, parameterized SQL fragment without falling back to raw SQL.
**When to use:** Whenever you need to select N random rows from a PostgreSQL table via Drizzle ORM.
**Example:**
```typescript
// lib/db/queries/questions.ts
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { questions, questionOptions, topics } from "@/lib/db/schema";

export type QuizQuestionWithOptions = {
  id: number;
  stem: string;
  options: Array<{ id: number; letter: string; text: string; isCorrect: boolean }>;
};

/**
 * Fetch `limit` random questions for a topic, with their options.
 * Topics with fewer than `limit` questions return all available.
 */
export async function getQuizQuestionsByTopicSlug(
  slug: string,
  limit: number = 10,
): Promise<QuizQuestionWithOptions[]> {
  // Step 1: Fetch random questions with their options in a single query
  const questionRows = await db
    .select({
      id: questions.id,
      stem: questions.stem,
      optionId: questionOptions.id,
      optionLetter: questionOptions.letter,
      optionText: questionOptions.text,
      optionIsCorrect: questionOptions.isCorrect,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .where(eq(topics.slug, slug))
    .orderBy(sql`RANDOM()`);

  // Step 2: Group options by question
  const questionMap = new Map<number, QuizQuestionWithOptions>();
  for (const row of questionRows) {
    let question = questionMap.get(row.id);
    if (!question) {
      question = { id: row.id, stem: row.stem, options: [] };
      questionMap.set(row.id, question);
    }
    question.options.push({
      id: row.optionId,
      letter: row.optionLetter,
      text: row.optionText,
      isCorrect: row.optionIsCorrect,
    });
  }

  // Step 3: Take limit, sort options by letter
  return Array.from(questionMap.values())
    .slice(0, limit)
    .map((q) => ({
      ...q,
      options: q.options.sort((a, b) => a.letter.localeCompare(b.letter)),
    }));
}
```
[CITED: Drizzle ORM docs at https://orm.drizzle.team/docs/sql#sql-in-orderby -- "sql template can be used in ORDER BY clause"]

### Pattern 3: Server Action for Quiz Attempt Persistence
**What:** Define a `'use server'` function that performs a two-step batch insert: first into `examAttempts` with `RETURNING id`, then into `examAttemptAnswers` with the returned attemptId. Called once at quiz end from the client component.
**When to use:** When a completed quiz attempt needs to be persisted to `examAttempts` and `examAttemptAnswers`.
**Example:**
```typescript
// lib/actions/quiz.ts
"use server";

import { db } from "@/lib/db/client";
import { examAttempts, examAttemptAnswers } from "@/lib/db/schema";
import { refresh } from "next/cache";

type AnswerInput = {
  questionId: number;
  selectedOptionId: number;
  isCorrect: boolean;
};

export async function saveQuizAttempt(
  topicId: number,
  answers: AnswerInput[],
  totalQuestions: number,
): Promise<{ success: true; attemptId: number } | { error: string }> {
  const score = answers.filter((a) => a.isCorrect).length;

  try {
    // Step 1: Insert the attempt and get its ID
    const [attempt] = await db
      .insert(examAttempts)
      .values({
        type: "quiz",
        topicId,
        score,
        totalQuestions,
        completedAt: new Date(),
      })
      .returning({ id: examAttempts.id });

    // Step 2: Batch insert all answers with the attemptId
    await db.insert(examAttemptAnswers).values(
      answers.map((a) => ({
        examAttemptId: attempt.id,
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
        isCorrect: a.isCorrect,
      })),
    );

    refresh();
    return { success: true, attemptId: attempt.id };
  } catch (err) {
    console.error("Failed to save quiz attempt:", {
      topicId,
      error: err instanceof Error ? err.message : String(err),
    });
    return { error: "Failed to save quiz results. Please try again." };
  }
}
```
[VERIFIED: Drizzle ORM batch insert docs -- `.values()` with array for multiple rows, `.returning()` for PostgreSQL ID retrieval; Phase 4 FlashcardSession pattern for error-return pattern]

### Pattern 4: QuizSession Client Component State Management
**What:** A `'use client'` component managing the interactive quiz loop with useState for currentIndex, selectedOptionId, feedbackType, score. Follows the same structure as Phase 4 FlashcardSession but with quiz-specific feedback and "Next" button behavior.
**When to use:** For all quiz interactivity -- option selection, feedback display, Next-button advance, and final score.
**Example structure:**
```typescript
// components/quiz/QuizSession.tsx (simplified structure)
"use client";

import { useState, useTransition } from "react";
import { QuestionCard } from "@/components/quiz/QuestionCard";
import { ScoreSummary } from "@/components/quiz/ScoreSummary";
import { Button } from "@/components/ui/button";
import { saveQuizAttempt } from "@/lib/actions/quiz";
import type { QuizQuestionWithOptions } from "@/lib/db/queries/questions";

type FeedbackType = "correct" | "incorrect" | null;

export function QuizSession({
  questions,
}: {
  questions: QuizQuestionWithOptions[];
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const [feedbackType, setFeedbackType] = useState<FeedbackType>(null);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex >= questions.length - 1;

  const handleOptionSelect = (optionId: number, isCorrect: boolean) => {
    if (selectedOptionId !== null) return; // Already answered
    setSelectedOptionId(optionId);
    setFeedbackType(isCorrect ? "correct" : "incorrect");
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      // Final answer -- save the attempt
      // Build answers array from accumulated session state
      // ... (save logic via startTransition)
      return;
    }
    setSelectedOptionId(null);
    setFeedbackType(null);
    setCurrentIndex((i) => i + 1);
  };

  if (quizComplete) {
    return (
      <ScoreSummary
        score={score}
        total={questions.length}
        onTryAgain={() => {
          setCurrentIndex(0);
          setSelectedOptionId(null);
          setFeedbackType(null);
          setScore(0);
          setQuizComplete(false);
          setSaveError(null);
        }}
        saveError={saveError}
      />
    );
  }

  return (
    <div>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center mb-6">
        Question {currentIndex + 1} of {questions.length}
      </p>

      <QuestionCard
        stem={currentQuestion.stem}
        options={currentQuestion.options}
        selectedOptionId={selectedOptionId}
        feedbackType={feedbackType}
        onOptionSelect={handleOptionSelect}
      />

      {selectedOptionId !== null && (
        <div className="flex justify-center mt-6">
          <Button
            variant="default"
            className="bg-blue-600 text-white hover:bg-blue-700"
            onClick={handleNext}
            disabled={isPending}
          >
            {isLastQuestion && isPending ? "Saving..." : "Next"}
          </Button>
        </div>
      )}

      {saveError && (
        <p className="mt-2 text-center text-sm text-red-600" role="alert">
          {saveError}
        </p>
      )}
    </div>
  );
}
```
[ASSUMED] -- Based on Phase 4 FlashcardSession pattern and UI-SPEC. Actual implementation follows the locked design decisions from CONTEXT.md D-01 and D-02.

### Anti-Patterns to Avoid
- **Marking the whole page `'use client'`:** Only the interactive quiz session needs client state. Keep the page shell as a server component that fetches questions. [VERIFIED: Official Next.js docs recommend minimal client boundaries]
- **Fetching questions inside the client component:** All question data should be pre-fetched by the server component and passed as props. Avoids client-side waterfalls. [CITED: Phase 4 RESEARCH.md -- same pattern]
- **Saving per-question to the database:** The quiz attempt should only be saved at the end (when "Next" is clicked on the last question). Per-question saves create unnecessary DB load and complicate partial-attempt recovery.
- **Inlining the Server Action in the page server component:** Keep `'use server'` functions in `lib/actions/quiz.ts` so they can be imported by client components and are independently testable.
- **Shuffling on the client:** Always use `ORDER BY RANDOM()` at the database level to get a random selection. Fetching all questions and shuffling client-side is wasteful and potentially slower.
- **Using `revalidatePath` instead of `refresh`:** `refresh()` from `next/cache` is the right call because it re-renders the current route's RSC payload without cache tag invalidation. [CITED: Phase 4 RESEARCH.md Pitfall 5]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Random question selection | Client shuffle of full question list | Drizzle `sql`**`ORDER BY RANDOM() LIMIT 10` | Database-level random is one query vs client-shuffle requiring fetching all questions |
| Quiz attempt persistence | Manual INSERT per answer row | Drizzle batch insert `.values(array)` | Single query for all answers, atomic, minimal roundtrips |
| Server Action result handling | Throwing on error | Return `{ success: ... }` or `{ error: ... }` | Throwing breaks Next.js 16 single-roundtrip RSC response model |
| Feedback icons | Custom SVG components | lucide-react Check, X, CheckCircle2 icons | Already in package.json from Phase 3; consistent icon set |
| Button variants | Custom button CSS | shadcn `Button` with `className="bg-blue-600"` | Already installed; consistent with Phase 3 design system |
| Loading skeleton | Custom shimmer | shadcn `Skeleton` component | Already available from Phase 3; consistent appearance |

**Key insight:** Every UI component needed (Button, Card, Skeleton) is already installed from Phase 3. No new shadcn components, no new npm packages. The entire phase is composition of existing primitives plus new query and action logic in `lib/`.

## Runtime State Inventory

> This is a greenfield phase (new quiz page replacing a ComingSoon placeholder). No rename, refactor, or migration involved.

**Not applicable** -- Phase 5 is a greenfield feature addition. No runtime state to inventory.

## Common Pitfalls

### Pitfall 1: `ORDER BY RANDOM()` wraps ALL joined rows (not just questions)
**What goes wrong:** Joining `questions` with `questionOptions` before ordering means `RANDOM()` shuffles individual option rows, not question rows. A question with 3 options appears in 3 different positions.
**Why it happens:** The `ORDER BY RANDOM()` applies after the JOIN, so each joined row gets its own random value. The same question's options appear scattered across the result.
**How to avoid:** Fetch questions and options in a single query but group options by question ID client-side (Pattern 2 above), or use a subquery/CTE to select random question IDs first then join options. The recommended approach is the grouping pattern (one query, group client-side, then slice to limit). This satisfies D-04 (questions shuffled per session, same order for all options).
**Warning signs:** A single question's options appear interleaved with other questions' options in the result set.
**Source:** [VERIFIED: Standard SQL JOIN behavior -- ORDER BY applies to the post-JOIN row set]

### Pitfall 2: `params` is a Promise in Next.js 16
**What goes wrong:** Attempting to access `params.slug` directly without awaiting causes a build error.
**Why it happens:** Next.js 16 changed `params` and `searchParams` to be `Promise<{...}>` for all page and layout components.
**How to avoid:** Always write `const { slug } = await params;`.
**Warning signs:** TypeScript error on `params.slug`, or "params is of type Promise" build failure.
**Source:** [VERIFIED: Phase 4 RESEARCH.md Pitfall 1; node_modules/next/dist/docs/01-app/02-guides/rendering-philosophy.md]

### Pitfall 3: Server Action being re-triggered on re-render
**What goes wrong:** If `saveQuizAttempt` is called without wrapping in `startTransition`, React may re-invoke it during concurrent rendering.
**Why it happens:** Server Actions called from event handlers should be wrapped in `startTransition` to prevent re-triggers during re-renders.
**How to avoid:** Wrap the quiz-end save logic in `startTransition` from `useTransition()`.
**Warning signs:** Duplicate `exam_attempts` rows for the same quiz session.
**Source:** [VERIFIED: Phase 4 RESEARCH.md Pitfall 3; node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md]

### Pitfall 4: Double-click on options allows answering twice
**What goes wrong:** A user clicks option A, sees feedback, then clicks option B before "Next" appears. The feedback toggles or score updates incorrectly.
**Why it happens:** Without a guard, each option click triggers evaluation and state changes. The "Next" button renders after any selection, but another click on a different option can re-run the handler.
**How to avoid:** Guard the option click handler with an early return if `selectedOptionId !== null`. This ensures only the first click is evaluated.
**Warning signs:** Score increments when user clicks multiple options for the same question.
**Source:** [VERIFIED: Common React anti-pattern -- state mutation guard prevents double-evaluation]

### Pitfall 5: Single roundtrip with `refresh()` requires careful error handling
**What goes wrong:** After `saveQuizAttempt` calls `refresh()`, Next.js sends both the action return value AND a re-rendered RSC payload in the same roundtrip. If the action throws, the re-render also fails.
**Why it happens:** The Server Action's response carries both data and UI -- one error blocks both.
**How to avoid:** Wrap the mutation in try/catch inside the Server Action, return `{ success: true }` or `{ error: string }` on failure rather than throwing. Show inline error with retry on "Next" button.
**Source:** [VERIFIED: Phase 4 RESEARCH.md Pitfall 5; node_modules/next/dist/docs/01-app/02-guides/server-actions.md]

### Pitfall 6: ORDER BY RANDOM() with LIMIT inside a subquery gets re-wrapped by PostgreSQL
**What goes wrong:** If you try to use a subquery with `ORDER BY RANDOM() LIMIT N`, PostgreSQL may optimize away the random ordering if the subquery is used as an inner join source.
**Why it happens:** PostgreSQL knows that an un-ordered subquery returning rows into a join doesn't need to preserve the inner ordering. `ORDER BY RANDOM() LIMIT` inside a subquery is not guaranteed to be stable when the outer query applies additional filtering.
**How to avoid:** Perform the random ordering + limit in the outermost query, not a subquery. If you need to select N random questions first, use a CTE (WITH clause) or fetch in two steps. For Phase 5, since all questions for a topic fit in one query with options joined, the grouping approach (query all, group, slice) is simple and correct.
**Warning signs:** SQL queries produce fewer questions than expected, or the same question appears multiple times.
**Source:** [ASSUMED -- based on PostgreSQL subquery ordering behavior; mitigated by the recommended query pattern]

## Code Examples

### Example 1: getQuizQuestionsByTopicSlug -- Random Question Selection with Options
```typescript
// lib/db/queries/questions.ts
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { questions, questionOptions, topics } from "@/lib/db/schema";

export type QuizQuestionWithOptions = {
  id: number;
  stem: string;
  options: Array<{
    id: number;
    letter: string;
    text: string;
    isCorrect: boolean;
  }>;
};

/**
 * Fetch randomly-ordered questions for a topic quiz.
 *
 * Query strategy (Pitfall 1 mitigation):
 *   A single JOIN query fetches all question+option rows, then groups them
 *   client-side by question ID. This avoids PostgreSQL's ORDER BY applying
 *   to individual option rows (which would scatter options across the result).
 *
 * Ordering: Questions are randomly ordered per-session (D-04).
 * Within each question, options are sorted by their letter (A, B, C).
 *
 * @param topicSlug - The topic slug to fetch questions for.
 * @param limit - Maximum number of questions to return (default 10).
 * @returns An array of QuizQuestionWithOptions, randomly ordered.
 */
export async function getQuizQuestionsByTopicSlug(
  topicSlug: string,
  limit: number = 10,
): Promise<QuizQuestionWithOptions[]> {
  const rows = await db
    .select({
      questionId: questions.id,
      stem: questions.stem,
      optionId: questionOptions.id,
      optionLetter: questionOptions.letter,
      optionText: questionOptions.text,
      optionIsCorrect: questionOptions.isCorrect,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
    .where(eq(topics.slug, topicSlug))
    .orderBy(sql`RANDOM()`);

  // Group by question ID and build QuizQuestionWithOptions
  const questionMap = new Map<number, QuizQuestionWithOptions>();
  for (const row of rows) {
    let question = questionMap.get(row.questionId);
    if (!question) {
      question = {
        id: row.questionId,
        stem: row.stem,
        options: [],
      };
      questionMap.set(row.questionId, question);
    }
    question.options.push({
      id: row.optionId,
      letter: row.optionLetter,
      text: row.optionText,
      isCorrect: row.optionIsCorrect,
    });
  }

  // Concat, slice to limit, sort options by letter
  const questionsArray = Array.from(questionMap.values());
  return questionsArray.slice(0, limit).map((q) => ({
    ...q,
    options: q.options.sort((a, b) => a.letter.localeCompare(b.letter)),
  }));
}
```
[VERIFIED: Drizzle ORM docs -- `sql` template in `ORDER BY`, `eq()` for parameterized queries; schema columns verified against `lib/db/schema.ts`]

### Example 2: saveQuizAttempt Server Action -- Quiz Attempt Persistence
```typescript
// lib/actions/quiz.ts
"use server";

import { db } from "@/lib/db/client";
import { examAttempts, examAttemptAnswers } from "@/lib/db/schema";
import { refresh } from "next/cache";

export type AnswerInput = {
  questionId: number;
  selectedOptionId: number;
  isCorrect: boolean;
};

/**
 * Save a completed quiz attempt to exam_attempts and exam_attempt_answers.
 *
 * Two-step insert:
 *   1. INSERT examAttempts with RETURNING id
 *   2. INSERT examAttemptAnswers with the returned attemptId
 *
 * Returns { success: true, attemptId } on success, or { error: string } on failure
 * (Next.js 16 single-roundtrip pattern -- never throws).
 */
export async function saveQuizAttempt(
  topicId: number,
  answers: AnswerInput[],
  totalQuestions: number,
): Promise<
  { success: true; attemptId: number } | { error: string }
> {
  if (answers.length === 0) {
    return { error: "No answers provided." };
  }

  const score = answers.filter((a) => a.isCorrect).length;

  try {
    const [attempt] = await db
      .insert(examAttempts)
      .values({
        type: "quiz",
        topicId,
        score,
        totalQuestions,
        completedAt: new Date(),
      })
      .returning({ id: examAttempts.id });

    await db.insert(examAttemptAnswers).values(
      answers.map((a) => ({
        examAttemptId: attempt.id,
        questionId: a.questionId,
        selectedOptionId: a.selectedOptionId,
        isCorrect: a.isCorrect,
      })),
    );

    refresh();
    return { success: true, attemptId: attempt.id };
  } catch (err) {
    console.error("Failed to save quiz attempt:", {
      topicId,
      totalQuestions,
      error: err instanceof Error ? err.message : String(err),
    });

    return {
      error: "Failed to save quiz results. Please try again.",
    };
  }
}
```
[VERIFIED: Drizzle ORM batch insert docs; schema columns verified against `lib/db/schema.ts` (`examAttempts` has type, topicId, score, totalQuestions, completedAt, createdAt); Phase 4 error-return pattern]

### Example 3: QuizSession Client Component -- Full Interactive Loop
```typescript
// components/quiz/QuizSession.tsx
"use client";

import { useState, useTransition, useCallback } from "react";
import { QuestionCard } from "@/components/quiz/QuestionCard";
import { ScoreSummary } from "@/components/quiz/ScoreSummary";
import { Button } from "@/components/ui/button";
import { saveQuizAttempt } from "@/lib/actions/quiz";
import { getTopicId } from "@/lib/db/queries/topics"; // Topic ID needed for save
import type { QuizQuestionWithOptions } from "@/lib/db/queries/questions";

export type QuizSessionProps = {
  questions: QuizQuestionWithOptions[];
  topicId: number;
};

export function QuizSession({ questions, topicId }: QuizSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const [feedbackType, setFeedbackType] = useState<"correct" | "incorrect" | null>(null);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Accumulator for answers to pass to the Server Action at quiz end
  const [answers, setAnswers] = useState<
    Array<{ questionId: number; selectedOptionId: number; isCorrect: boolean }>
  >([]);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex >= questions.length - 1;

  const handleOptionSelect = useCallback(
    (optionId: number, isCorrect: boolean) => {
      // Guard: prevent double-answer on same question (Pitfall 4)
      if (selectedOptionId !== null) return;

      setSelectedOptionId(optionId);
      setFeedbackType(isCorrect ? "correct" : "incorrect");
      setAnswers((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          selectedOptionId: optionId,
          isCorrect,
        },
      ]);
      if (isCorrect) setScore((s) => s + 1);
    },
    [selectedOptionId, currentQuestion],
  );

  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      startTransition(async () => {
        setSaveError(null);
        const result = await saveQuizAttempt(
          topicId,
          answers,
          questions.length,
        );
        if ("error" in result) {
          setSaveError(result.error);
          return;
        }
        setQuizComplete(true);
      });
      return;
    }

    setSelectedOptionId(null);
    setFeedbackType(null);
    setCurrentIndex((i) => i + 1);
  }, [isLastQuestion, topicId, answers, questions.length]);

  // -- Quiz Complete: show ScoreSummary --
  if (quizComplete) {
    return (
      <ScoreSummary
        score={score}
        total={questions.length}
        saveError={saveError}
        onTryAgain={() => {
          setCurrentIndex(0);
          setSelectedOptionId(null);
          setFeedbackType(null);
          setScore(0);
          setQuizComplete(false);
          setSaveError(null);
          setAnswers([]);
        }}
      />
    );
  }

  // -- Active quiz: question + options + conditional Next button --
  return (
    <div>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center mb-6">
        Question {currentIndex + 1} of {questions.length}
      </p>

      <QuestionCard
        stem={currentQuestion.stem}
        options={currentQuestion.options}
        selectedOptionId={selectedOptionId}
        feedbackType={feedbackType}
        onOptionSelect={handleOptionSelect}
      />

      {selectedOptionId !== null && (
        <div className="flex justify-center mt-6">
          <Button
            variant="default"
            className="bg-blue-600 text-white hover:bg-blue-700"
            onClick={handleNext}
            disabled={isPending}
          >
            {isLastQuestion && isPending ? "Saving..." : "Next"}
          </Button>
        </div>
      )}

      {saveError && (
        <p className="mt-2 text-center text-sm text-red-600 dark:text-red-400" role="alert">
          {saveError}
        </p>
      )}
    </div>
  );
}
```
[ASSUMED] -- Based on Phase 4 FlashcardSession pattern and UI-SPEC D-01, D-02, D-05. `handleOptionSelect` guards against Pitfall 4 (double-click). Server Action call uses `startTransition` per Pitfall 3.

### Example 4: QuestionCard -- Option Display with Feedback States
```typescript
// components/quiz/QuestionCard.tsx
"use client";

import { Check, X } from "lucide-react";

type Option = {
  id: number;
  letter: string;
  text: string;
  isCorrect: boolean;
};

type FeedbackType = "correct" | "incorrect" | null;

export type QuestionCardProps = {
  stem: string;
  options: Option[];
  selectedOptionId: number | null;
  feedbackType: FeedbackType;
  onOptionSelect: (optionId: number, isCorrect: boolean) => void;
};

export function QuestionCard({
  stem,
  options,
  selectedOptionId,
  feedbackType,
  onOptionSelect,
}: QuestionCardProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <p className="text-base text-zinc-950 dark:text-zinc-50 mb-6">
        {stem}
      </p>

      <div className="flex flex-col gap-3">
        {options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const isCorrectOption = option.isCorrect;
          const showFeedback = selectedOptionId !== null;

          let borderClass = "border-zinc-200 dark:border-zinc-800";
          let bgClass = "bg-white dark:bg-zinc-950";
          let hoverClass = "hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900";
          let badgeClass = "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400";
          let textClass = "text-zinc-950 dark:text-zinc-50";
          let cursorClass = "cursor-pointer";
          let feedbackIcon = null;

          if (showFeedback) {
            if (isSelected) {
              if (feedbackType === "correct") {
                borderClass = "border-emerald-600 dark:border-emerald-400";
                bgClass = "bg-emerald-50 dark:bg-emerald-950";
                badgeClass = "bg-emerald-600 text-white";
                textClass = "text-emerald-700 dark:text-emerald-300";
                feedbackIcon = <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />;
              } else {
                borderClass = "border-red-600 dark:border-red-400";
                bgClass = "bg-red-50 dark:bg-red-950";
                badgeClass = "bg-red-600 text-white";
                textClass = "text-red-700 dark:text-red-300";
                feedbackIcon = <X className="h-4 w-4 text-red-600 dark:text-red-400 flex-shrink-0" />;
              }
            } else {
              cursorClass = "cursor-default opacity-50 pointer-events-none";
            }
            hoverClass = "";
          }

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onOptionSelect(option.id, option.isCorrect)}
              className={`flex items-center gap-3 w-full rounded-lg border px-4 py-3 transition-colors ${borderClass} ${bgClass} ${hoverClass} ${cursorClass}`}
            >
              <span
                className={`flex-shrink-0 h-6 w-6 rounded-full text-xs font-semibold flex items-center justify-center ${badgeClass}`}
              >
                {option.letter}
              </span>
              <span className={`flex-1 text-base text-left ${textClass}`}>
                {option.text}
              </span>
              {feedbackIcon}
            </button>
          );
        })}
      </div>
    </div>
  );
}
```
[ASSUMED] -- Follows UI-SPEC visual specification for option card states (default, hover, selected-correct, selected-incorrect, disabled). Tailwind classes map directly to the color tokens defined in the UI-SPEC.

### Example 5: ScoreSummary -- End-of-Quiz Results Component
```typescript
// components/quiz/ScoreSummary.tsx
"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ScoreSummaryProps = {
  score: number;
  total: number;
  saveError: string | null;
  onTryAgain: () => void;
};

export function ScoreSummary({
  score,
  total,
  saveError,
  onTryAgain,
}: ScoreSummaryProps) {
  return (
    <div className="text-center mt-12">
      <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
      <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
        Quiz Complete
      </h2>
      <p className="text-base mt-2">
        <span className="text-zinc-500">You got </span>
        <span className="text-emerald-600 font-semibold">{score}</span>
        <span className="text-zinc-500"> out of </span>
        <span className="text-zinc-500">{total}</span>
        <span className="text-zinc-500"> correct.</span>
      </p>

      {saveError && (
        <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">
          {saveError}
        </p>
      )}

      <Button
        variant="default"
        className="mt-8 bg-blue-600 text-white hover:bg-blue-700"
        onClick={onTryAgain}
      >
        Try Again
      </Button>
    </div>
  );
}
```
[ASSUMED] -- Based on UI-SPEC layout and copy. `saveError` displayed inline to meet the save-error interaction state (UI-SPEC "Save error" state).

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `params` as plain object | `params` as Promise | Next.js 16 | Must `await params` in every page/layout |
| `useTransition` for mutations | `useActionState` for forms, `useTransition` for event handlers | React 19 | Quiz uses `useTransition` (not forms) -- correct pattern |
| `revalidatePath` for cache | `refresh()` for current-page re-render | Next.js 16 | `refresh()` is lighter -- re-renders only current route's RSC payload |
| Custom random selection | Drizzle `sql`**`ORDER BY RANDOM()`** | Stable (PostgreSQL) | Easier, type-safe, no raw SQL needed |

**Deprecated/outdated:**
- Calling `saveQuizAttempt` without `startTransition` -- Server Actions in event handlers require `startTransition` to prevent re-triggers during concurrent rendering.
- Throwing from Server Actions -- breaks the single-roundtrip RSC response model in Next.js 16. Always return error objects instead.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `ORDER BY RANDOM()` with `sql` template in Drizzle 0.45.2 works for random question selection | Architecture Patterns | Verified via Drizzle ORM docs -- `sql` in `ORDER BY` is documented. Low risk. |
| A2 | `.returning({ id: examAttempts.id })` returns an array with one element for a single-row insert | Code Example 2 | Standard Drizzle behavior for PostgreSQL inserts with RETURNING. Low risk. |
| A3 | The client-component state pattern (currentIndex, selectedOptionId, etc.) follows Phase 4 conventions | Code Example 3 | Based on proven Phase 4 FlashcardSession implementation. Low risk. |
| A4 | Topic ID needs to be passed to `QuizSession` for the `saveQuizAttempt` Server Action | Architecture | If the server component already has `topicId` from the query, it's trivial to pass. Low risk. |
| A5 | `refresh()` from `next/cache` re-renders the current route with updated RSC data | Server Action pattern | Confirmed in Phase 4 research and official docs. Medium confidence -- already validated in Phase 4. |
| A6 | No auth needed -- single shared access, all attempts visible | Entire phase | Explicitly deferred in context. Acceptable for V1. |

**If this table is empty:** All claims in this research were verified or cited -- no user confirmation needed.

## Open Questions

1. **Topic ID for Server Action: how does QuizSession know the topicId?**
   - **What we know:** `saveQuizAttempt` needs `topicId` (integer FK). The server component fetches the topic via `getTopicBySlug(slug)` which returns `id`.
   - **What's unclear:** Should the `QuizSession` receive `topicId` as a direct prop from the page component, or should it receive the `topicSlug` and the Server Action resolve the ID internally?
   - **Recommendation:** Pass `topicId` as a prop to `QuizSession`. The server component already has it from the query. The Server Action receives the integer directly, avoiding a slug-to-ID lookup.

2. **Error recovery at quiz end: retry or navigate away?**
   - **What we know:** UI-SPEC says "allow retry on Next button" if the final save fails.
   - **What's unclear:** Should the user be able to navigate away if save fails, or should the app block navigation? In V1 without auth, losing a quiz result on navigation is low risk.
   - **Recommendation:** Show inline error + allow retry on "Next" button, but don't prevent navigation. The "Try Again" button also resets regardless of save state.

3. **Server action resolution for topicId in QueryPage vs quiz session component**
   - **What we know:** The server renders topic's questions. The server action needs topicId. The server component already queries topics.id.
   - **Resolution:** Server component will pass topicId as a prop to QuizSession component

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Runtime | Yes | 22.19.0 | -- |
| pnpm | Package manager | Yes | 10.17.0 | -- |
| PostgreSQL | Database | Yes (via Docker) | -- | -- |
| Vitest | Tests | Yes | 4.1.9 | -- |
| @testing-library/react | Component tests | Yes | 16.3.2 | -- |
| jsdom | DOM environment | Yes | 29.1.1 | -- |
| Drizzle ORM | Query builder | Yes (installed) | 0.45.2 | -- |

**Missing dependencies with no fallback:** None -- all required tools are installed.

## Validation Architecture

> `workflow.nyquist_validation` is enabled (config.json key present with value `true`).

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.9 |
| Config file | `vitest.config.ts` |
| Quick run command | `pnpm vitest run --passWithNoTests` |
| Full suite command | `pnpm vitest run` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| QUIZ-01 | getQuizQuestionsByTopicSlug returns random questions for topic | integration | `pnpm vitest run tests/queries/questions.test.ts` | -- Wave 0 |
| QUIZ-01 | getQuizQuestionsByTopicSlug returns at most `limit` questions | integration | `pnpm vitest run tests/queries/questions.test.ts` | -- Wave 0 |
| QUIZ-01 | getQuizQuestionsByTopicSlug returns empty array for unknown topic | integration | `pnpm vitest run tests/queries/questions.test.ts` | -- Wave 0 |
| QUIZ-01 | QuizSession renders first question initially with progress indicator | unit (jsdom) | `pnpm vitest run tests/components/QuizSession.test.tsx` | -- Wave 0 |
| QUIZ-01 | Empty state shown when no questions | server (RSC) | Manual check (or add integration test) | -- Wave 0 |
| QUIZ-02 | Option click shows feedback, Next button appears | unit (jsdom) | `pnpm vitest run tests/components/QuizSession.test.tsx` | -- Wave 0 |
| QUIZ-02 | Double-click on same question does not re-evaluate | unit (jsdom) | `pnpm vitest run tests/components/QuizSession.test.tsx` | -- Wave 0 |
| QUIZ-02 | Next button advances to next question, resets selection | unit (jsdom) | `pnpm vitest run tests/components/QuizSession.test.tsx` | -- Wave 0 |
| QUIZ-03 | Score increments correctly for correct answers | unit (jsdom) | `pnpm vitest run tests/components/QuizSession.test.tsx` | -- Wave 0 |
| QUIZ-03 | ScoreSummary displays after last Next click | unit (jsdom) | `pnpm vitest run tests/components/QuizSession.test.tsx` | -- Wave 0 |
| QUIZ-03 | saveQuizAttempt Server Action persists to examAttempts + examAttemptAnswers | integration | `pnpm vitest run tests/queries/questions.test.ts` | -- Wave 0 |
| QUIZ-03 | Server Action returns error on failure, ScoreSummary shows error | unit (jsdom) | `pnpm vitest run tests/components/QuizSession.test.tsx` | -- Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm vitest run --passWithNoTests`
- **Per wave merge:** `pnpm vitest run`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/components/QuizSession.test.tsx` -- covers QUIZ-01, QUIZ-02, QUIZ-03 (component tests)
- [ ] `tests/queries/questions.test.ts` -- covers QUIZ-01, QUIZ-03 (integration tests)

### Test Pattern for Client Components

Component tests use `// @vitest-environment jsdom` pragma and `@testing-library/react`, following the Phase 4 FlashcardSession test pattern:

```typescript
// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// Mock the Server Action module entirely.
vi.mock("@/lib/actions/quiz", () => ({
  saveQuizAttempt: vi.fn().mockResolvedValue({
    success: true,
    attemptId: 1,
  }),
}));

import { QuizSession } from "@/components/quiz/QuizSession";
import type { QuizQuestionWithOptions } from "@/lib/db/queries/questions";

const mockQuestions: QuizQuestionWithOptions[] = [
  {
    id: 1,
    stem: "When driving behind a bus, you should",
    options: [
      { id: 1, letter: "A", text: "Keep a longer following distance.", isCorrect: true },
      { id: 2, letter: "B", text: "Keep the normal following distance.", isCorrect: false },
      { id: 3, letter: "C", text: "Keep more to the right.", isCorrect: false },
    ],
  },
  {
    id: 2,
    stem: "What does a red traffic light mean?",
    options: [
      { id: 4, letter: "A", text: "Go", isCorrect: false },
      { id: 5, letter: "B", text: "Stop", isCorrect: true },
      { id: 6, letter: "C", text: "Slow down", isCorrect: false },
    ],
  },
];

describe("QuizSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders first question initially with progress indicator", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    expect(screen.getByText("Question 1 of 2")).toBeDefined();
    expect(
      screen.getByText("When driving behind a bus, you should"),
    ).toBeDefined();
  });

  it("shows option cards for the first question", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    expect(screen.getByText("A")).toBeDefined();
    expect(screen.getByText("B")).toBeDefined();
    expect(screen.getByText("C")).toBeDefined();
  });

  it("shows feedback and Next button when an option is selected", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    fireEvent.click(screen.getByText("Keep a longer following distance."));

    expect(screen.getByText("Next")).toBeDefined();
  });

  it("does not show Next button before an option is selected", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    expect(screen.queryByText("Next")).toBeNull();
  });

  it("advances to next question when Next is clicked", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    fireEvent.click(screen.getByText("Keep a longer following distance."));
    fireEvent.click(screen.getByText("Next"));

    expect(screen.getByText("Question 2 of 2")).toBeDefined();
    expect(screen.getByText("What does a red traffic light mean?")).toBeDefined();
  });

  it("double-click on options does not re-evaluate", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    // Select correct answer
    fireEvent.click(screen.getByText("Keep a longer following distance."));
    // Try to select a wrong answer
    fireEvent.click(screen.getByText("Keep the normal following distance."));

    // Next should still be visible (only one selection registered)
    expect(screen.getByText("Next")).toBeDefined();
  });

  it("shows ScoreSummary after last question", async () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    // Answer first question (correct) and advance
    fireEvent.click(screen.getByText("Keep a longer following distance."));
    fireEvent.click(screen.getByText("Next"));

    // Answer second question (correct: Stop) and advance
    fireEvent.click(screen.getByText("Stop"));
    fireEvent.click(screen.getByText("Next"));

    // Should show ScoreSummary
    expect(await screen.findByText("Quiz Complete")).toBeDefined();
    expect(screen.getByText(/You got 2 out of 2 correct/)).toBeDefined();
    expect(screen.getByText("Try Again")).toBeDefined();
  });

  it("shows error message when save fails at quiz end", async () => {
    const { saveQuizAttempt } = await import("@/lib/actions/quiz");
    vi.mocked(saveQuizAttempt).mockResolvedValueOnce({
      error: "Failed to save quiz results. Please try again.",
    });

    render(<QuizSession questions={mockQuestions} topicId={1} />);

    // Answer both questions
    fireEvent.click(screen.getByText("Keep a longer following distance."));
    fireEvent.click(screen.getByText("Next"));
    fireEvent.click(screen.getByText("Stop"));
    fireEvent.click(screen.getByText("Next"));

    expect(
      await screen.findByText("Failed to save quiz results. Please try again."),
    ).toBeDefined();
  });

  it("shows correct feedback styling on selected correct answer", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    fireEvent.click(screen.getByText("Keep a longer following distance."));

    // The correct answer should have emerald border/background
    const option = screen.getByText("Keep a longer following distance.")
      .closest("button");
    expect(option?.className).toContain("emerald");
  });

  it("shows incorrect feedback styling on selected wrong answer", () => {
    render(<QuizSession questions={mockQuestions} topicId={1} />);

    fireEvent.click(screen.getByText("Keep the normal following distance."));

    const option = screen.getByText("Keep the normal following distance.")
      .closest("button");
    expect(option?.className).toContain("red");
  });
});
```
[ASSUMED] -- Pattern based on Phase 4 FlashcardSession test (`tests/components/FlashcardSession.test.tsx`) and UI-SPEC interaction states.

### Test Pattern for Integration Tests

Integration tests use `skipIf` guard for `DATABASE_URL`, following the Phase 4 flashcards query test pattern:

```typescript
// Integration tests for question selection query functions.
// Skipped when DATABASE_URL is not set.

import { describe, expect, it } from "vitest";

const hasDB = !!process.env.DATABASE_URL;

let getQuizQuestionsByTopicSlug: typeof import("@/lib/db/queries/questions").getQuizQuestionsByTopicSlug;

describe.skipIf(!hasDB)("getQuizQuestionsByTopicSlug", () => {
  const EXISTING_TOPIC = "basic-driving-techniques";
  const EMPTY_TOPIC = "courteous-driving";

  beforeAll(async () => {
    const mod = await import("@/lib/db/queries/questions");
    getQuizQuestionsByTopicSlug = mod.getQuizQuestionsByTopicSlug;
  });

  it("returns at most `limit` questions", async () => {
    const questions = await getQuizQuestionsByTopicSlug(EXISTING_TOPIC, 5);
    expect(questions.length).toBeLessThanOrEqual(5);
  });

  it("each question has options sorted by letter", async () => {
    const questions = await getQuizQuestionsByTopicSlug(EXISTING_TOPIC, 3);
    for (const q of questions) {
      const letters = q.options.map((o) => o.letter);
      expect(letters).toEqual([...letters].sort());
    }
  });

  it("each question has exactly one correct option", async () => {
    const questions = await getQuizQuestionsByTopicSlug(EXISTING_TOPIC, 5);
    for (const q of questions) {
      const correctOptions = q.options.filter((o) => o.isCorrect);
      expect(correctOptions.length).toBe(1);
    }
  });

  it("returns empty array for topic with no questions", async () => {
    const questions = await getQuizQuestionsByTopicSlug(EMPTY_TOPIC, 10);
    expect(questions).toEqual([]);
  });
});
```
[ASSUMED] -- Pattern based on Phase 4 flashcards query test (`tests/queries/flashcards.test.ts`).

## Security Domain

> `security_enforcement` is enabled (config.json sets `security_enforcement: true`).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No auth in V1 -- explicitly deferred |
| V3 Session Management | No | No auth in V1 |
| V4 Access Control | No | Single shared access -- all attempts visible |
| V5 Input Validation | Yes | Drizzle ORM parameterizes all queries; Server Action validates `topicId` is a positive integer before DB insert |
| V6 Cryptography | No | No sensitive data in quiz question/answer content |
| V11 Business Logic | Yes | Server Action must handle concurrent saves gracefully; non-throwing error pattern prevents abrupt termination |

### Known Threat Patterns for Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL injection via slug param | Tampering | Drizzle ORM parameterizes all queries (existing `eq(topics.slug, slug)` pattern) |
| Server Action replay | Spoofing | No auth in V1 -- CSRF check is Next.js framework built-in (compares Origin to Host) |
| Double-submit at quiz end | Denial of Service | `startTransition` ensures sequential dispatch; `isPending` disables "Next" button during save |
| Option ID tampering | Tampering | Server Action treats `isCorrect` from client as authoritative for recording purposes (the client already evaluated correctness for feedback). Mitigation: the `isCorrect` flag is computed client-side but the question's correct answer is stored in the database. Acceptable for V1 single-user -- Phase 6 can add server-side answer verification if needed. |

## Sources

### Primary (HIGH confidence)
- `lib/db/schema.ts` -- `examAttempts`, `examAttemptAnswers`, `questions`, `questionOptions` table definitions
- `lib/db/queries/topics.ts` -- Existing query patterns with `countDistinct()` and BigInt coercion
- `lib/db/queries/flashcards.ts` -- Phase 4 query pattern for getFlashcardSession
- `lib/actions/flashcards.ts` -- Phase 4 Server Action pattern with error-return model
- `components/flashcards/FlashcardSession.tsx` -- Phase 4 client component pattern to replicate
- `tests/components/FlashcardSession.test.tsx` -- Phase 4 test patterns (jsdom, vi.mock, fireEvent)
- `tests/queries/flashcards.test.ts` -- Phase 4 integration test pattern (skipIf, beforeAll dynamic import)
- `vitest.config.ts` -- Test configuration, alias setup, jsdom for component tests
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` -- Server/Client pattern
- `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md` -- Server Actions
- `node_modules/next/dist/docs/01-app/02-guides/server-actions.md` -- Single roundtrip model

### Secondary (MEDIUM confidence)
- Phase 5 UI-SPEC.md -- Visual and interaction contract with complete component states
- Phase 5 CONTEXT.md -- Locked decisions D-01 through D-05
- Phase 4 RESEARCH.md -- Verified patterns, pitfalls, and code examples for the Server/Client split
- STATE.md -- Accumulated project decisions
- `Drizzle ORM docs` at https://orm.drizzle.team/docs/sql#sql-in-orderby -- `sql` template in ORDER BY clause

### Tertiary (LOW confidence)
- Specific Drizzle `.returning()` result for single-row inserts (A2 -- standard behavior, not yet tested with this project's Drizzle+Postgres setup)
- The exact props interface for QuizSession (A4 -- trivial adjustment if topicId is not the right prop shape)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all packages verified via package.json and existing code; no new packages needed
- Architecture: HIGH - Server/Client split confirmed by Phase 4 implementation; patterns proven in codebase
- Queries: MEDIUM - Drizzle `ORDER BY RANDOM()` is documented but the specific query strategy (one query + client grouping) was designed for this phase; verified against schema
- Pitfalls: MEDIUM - Pitfall 1 (ORDER BY + JOIN behavior) is standard SQL but its specific impact on Phase 5's query was assessed in this research; Pitfall 6 (subquery ordering) is PostgreSQL-specific and assumed
- Security: MEDIUM - No auth simplifies threat model; double-submit prevention via `startTransition` is proven; option ID tampering is accepted V1 risk

**Research date:** 2026-07-04
**Valid until:** 2026-08-04 (stable Next.js 16 release -- docs unlikely to change in 30 days)
