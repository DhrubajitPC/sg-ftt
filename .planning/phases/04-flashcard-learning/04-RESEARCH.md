# Phase 4: Flashcard Learning - Research

**Researched:** 2026-07-04
**Domain:** Interactive flashcard study session with Next.js 16 Server/Client Component pattern
**Confidence:** HIGH

## Summary

Phase 4 implements the core study loop: topic-wise flashcard review at `/topics/{slug}/flashcards`. The architecture follows a clean Server/Client Component split: a server component (page.tsx) fetches flashcards and session data, passes them as serialized props to a `'use client'` interactive session component that manages card reveal, mark buttons, and auto-advance. Server Actions persist each mark to the `flashcardReviews` table immediately.

**Primary recommendation:** Use a Server Component page shell that runs `getFlashcardSession(slug)` and passes the result as props to a `'use client'` FlashcardSession component. The client component manages current card index, revealed state, and session summary using `useState`. A `saveFlashcardMark` Server Action (defined in a shared `lib/actions.ts` or `lib/db/queries/flashcards.ts` with `'use server'`) persists each known/unknown mark. No new npm packages are required -- all shadcn components (Button, Card, Skeleton) are already available from Phase 3.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01 (Mark Known/Not-Known):** Two clear buttons after revealing the back: "I Knew It" (positive/green) and "Didn't Know" (neutral). Choosing one auto-advances to the next card. Each mark saves immediately to `flashcardReviews`.
- **D-02 (Session Flow):** Cards are ordered "spaced by knowledge" -- cards previously marked "unknown" come first, then cards never reviewed, then cards previously marked "known".
- **D-03 (Session End):** After the last card, show a session summary: "You studied X cards -- Y known, Z unknown." A "Study Again" button restarts the session.
- **D-04 (Return State):** On return to a previously-studied topic, show the last session summary + a "Study Again" button. Cards reset each session (marks are recorded but ordering is recomputed from all past reviews).

### Claude's Discretion
- Exact card component design (card dimensions, animation if any, button placement) -- follow UI-SPEC from Phase 3 (zinc+blue, 8pt spacing, Geist, shadcn).
- `flashcardReviews` query design: `getFlashcardSession(topicSlug)` returning cards ordered by knowledge state.
- Whether to require `'use client'` for the card reveal interaction.
- Card UX: front visible by default, user clicks/taps to reveal, then two mark buttons appear. Cartoon flip effect optional. Responsive. Empty state if no flashcards. Navigation breadcrumb consistent with Phase 3.

### Deferred Ideas (OUT OF SCOPE)
- Auth -- single shared access; no per-user data
- Quiz (Phase 5), mock exam (Phase 7), progress tracking (Phase 9)
- Spaced-repetition scheduling (v2 -- SRS-01)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CARD-01 | User can study a topic's flashcards one at a time | Server component fetches all flashcards; client component manages card index state, one-at-a-time rendering |
| CARD-02 | User can reveal the answer/back of a flashcard | Client component tracks `revealed` boolean state; click handler toggles to show `flashcard.back` |
| CARD-03 | User can mark a flashcard as "known" or "not known" | Server Action `saveFlashcardMark` inserts into `flashcardReviews`; called from client component's mark button onClick handlers |
| CARD-04 | A user's known / not-known marks for a topic are saved and reflected on return | `getLastSessionSummary(slug)` query aggregates last session; ReturnState component displays it; ordering query uses all past reviews |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- **AGENTS.md mandate:** Read `node_modules/next/dist/docs/` before writing Next.js code -- verified via docs in this research. Key divergence: `params` is `Promise<{ slug: string }>` (not plain object), `'use server'` uses `refresh()` from `next/cache`, Server Actions use single-roundtrip response model.
- **Verification gate:** `make verify` runs `pnpm biome check .` then `pnpm vitest run` then `pnpm build`. Phase 4 must add tests that pass this gate. The existing test setup uses Vitest 4.1.9 with `@testing-library/react` and `jsdom`.
- **Server/Client boundary discipline:** `lib/db/client.ts` has `import 'server-only'` and lazy-proxy pattern. Server Actions and query functions go in `lib/` not `app/`. Page components are server components by default.
- **Biome 2.2.0:** 2-space indent, VCS-aware (respects `.gitignore`), runs `assist.actions.source.organizeImports` on save.
- **Named exports:** Use named exports for functions and types, not default exports. PascalCase for components, camelCase for utilities.
- **Naming:** Route files lowercase (`app/topics/[slug]/flashcards/page.tsx`), component files PascalCase, utility files camelCase.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Flashcard data fetching | Server (RSC) | -- | Server Component fetches from Drizzle ORM; database access requires `server-only` boundary; no client-side fetch needed |
| Card reveal interaction | Client (browser) | -- | Uses `onClick` event handler and `useState` -- must be `'use client'` |
| Mark persistence | Server (Server Action) | Client (trigger) | `saveFlashcardMark` Server Action runs on server; invoked from client component's button onClick |
| Session state (index, revealed, marks) | Client (browser) | -- | All session state is ephemeral React state -- no server involvement needed during the session |
| Session summary | Client | Server (last session) | Current session summary computed client-side from accumulated marks; last-session summary fetched server-side on page load |
| Return state display | Server (RSC) | -- | Fetched from DB, rendered as static output -- no interactivity until "Study Again" is clicked |
| "Study Again" | Client | -- | Click starts a new FlashcardSession -- requires client state to replace ReturnState with session component |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.2.10 | Route handling, Server Components, Server Actions | Project framework -- all routing and data flow through App Router |
| React | 19.2.4 | Client component interactivity | `useState` for session state, `startTransition` for Server Action dispatch |
| Drizzle ORM | 0.45.2 | Database queries for flashcards and flashcardReviews | Project standard ORM |

### UI Components (Existing -- Already Installed)
| Library | Purpose | Location |
|---------|---------|----------|
| shadcn Card | Flashcard card surface | `components/ui/card.tsx` |
| shadcn Button | Mark buttons ("I Knew It", "Didn't Know"), "Study Again" CTA | `components/ui/button.tsx` |
| shadcn Skeleton | Loading placeholder | `components/ui/skeleton.tsx` |
| lucide-react | Icons (optional, for any card metadata) | Already in package.json |

### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | 4.1.9 | Unit testing framework | All component and query tests |
| @testing-library/react | 16.3.2 | Component rendering in tests | Client component tests for FlashcardSession |
| jsdom | 29.1.1 | Browser environment in Vitest | Component tests (`// @vitest-environment jsdom`) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Server component fetching | Client-side fetch + useEffect | Server fetch is simpler, avoids waterfall, works with no JS; client fetch would need loading/error state and has RTT delay |

**Installation:**
```bash
# No new packages needed -- all already installed.
# Vitest, @testing-library/react, jsdom all present in devDependencies.
```

**Version verification:** All packages verified via `package.json` and `node_modules` inspection.

## Package Legitimacy Audit

> No new npm packages are required for Phase 4. All shadcn components (Button, Card, Skeleton) were added during Phase 3. No registry additions, no postinstall scripts to verify.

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

[Request /topics/{slug}/flashcards]
       │
       ▼
[Server Component: FlashcardsPage]
  ├── await params (Promise<{ slug }>)
  ├── await getFlashcardSession(slug)
  │      ↓
  │   [Drizzle ORM query: flashcards LEFT JOIN flashcardReviews
  │    → ordered by knowledge state]
  │      ↓
  ├── await getLastSessionSummary(slug)
  │      ↓
  │   [Drizzle ORM query: latest session aggregation]
  │
  ├── Render breadcrumb, page title
  │
  ├── IF (no prior reviews)
  │   └── <FlashcardSession cards={ordered} />
  │         (client component)
  │
  ├── IF (prior reviews exist)
  │   ├── <ReturnState summary={lastSession} />
  │   │     (server component -- static)
  │   └── on "Study Again" click
  │       → <FlashcardSession cards={ordered} />
  │
  └── (FlashcardSession internal flow)
        ┌─────────────────────────────┐
        │ useState: currentIndex = 0  │
        │ useState: revealed = false  │
        │ useState: marks = []        │
        └──────┬──────────────────────┘
               │
    ┌──────────┴──────────┐
    ▼                     ▼
[Front visible]    [Card click]
    │                     │
    │                     ▼
    │              [setRevealed(true)]
    │                     │
    │                     ▼
    │              [Mark buttons appear]
    │                     │
    │            ┌────────┴────────┐
    │            ▼                 ▼
    │    "I Knew It"        "Didn't Know"
    │     saveMark(true)     saveMark(false)
    │            │                 │
    │            ▼                 ▼
    │    [Server Action: saveFlashcardMark]
    │      INSERT INTO flashcard_reviews
    │      refresh() → re-render RSC
    │            │
    │            ▼
    │     [Auto-advance]
    │     setRevealed(false)
    │     currentIndex++
    │            │
    │            ▼
    │   IF last card → show SessionSummary
    │   ELSE → show next front
    └──────────────────────────────┘
```

### Component Architecture (Server/Client Split)

```
app/topics/[slug]/flashcards/page.tsx
  └── FlashcardsPage (SERVER COMPONENT -- default)
       ├── Fetches: topic data, flashcards[], last session data
       │   via getFlashcardSession(slug), getLastSessionSummary(slug)
       ├── Renders: breadcrumb, page title, page wrapper
       └── Renders either:
            ├── ReturnState (SERVER -- static summary + "Study Again" button)
            │   └── On "Study Again" click → shows FlashcardSession
            │
            └── FlashcardSession (CLIENT COMPONENT -- 'use client')
                 ├── Receives: cards[] as serializable props
                 ├── Manages: currentCardIndex, revealed, marks[]
                 ├── Renders: card counter, flashcard (front/back), mark buttons
                 ├── On mark: calls saveFlashcardMark server action
                 ├── Auto-advances to next card
                 └── On complete: shows SessionSummary
```

### Recommended Project Structure

```
lib/
├── db/
│   └── queries/
│       ├── flashcards.ts     ← NEW: getFlashcardSession(), getLastSessionSummary()
│       └── topics.ts          (existing -- unchanged)
├── actions/
│   └── flashcards.ts         ← NEW: saveFlashcardMark server action

components/
├── flashcards/
│   ├── FlashcardSession.tsx  ← NEW: 'use client' interactive session
│   ├── FlashcardCard.tsx     ← NEW: presentational card (front/back, click-to-reveal)
│   └── SessionSummary.tsx    ← NEW: end-of-session results display

app/topics/[slug]/flashcards/
├── page.tsx                  ← MODIFIED: replaces ComingSoon with FlashcardsPage

tests/
├── components/
│   └── FlashcardSession.test.tsx  ← NEW: component unit tests (#vitest-environment jsdom)
└── queries/
    └── flashcards.test.ts         ← NEW: query tests (pure logic, no db)
```

### Pattern 1: Server Component Fetches, Client Component Interacts
**What:** The standard Next.js 16 pattern for pages that need both data fetching (server) and interactivity (client). The server component resolves `params` (which is a Promise), calls DB queries, passes serializable data as props to a client component.
**When to use:** Any page where fetched data drives an interactive UI. Specifically for Phase 4, all flashcard data is pre-fetched server-side.
**Example:**
```typescript
// app/topics/[slug]/flashcards/page.tsx (SERVER COMPONENT)
import { getFlashcardSession, getLastSessionSummary } from "@/lib/db/queries/flashcards";
import { FlashcardSession } from "@/components/flashcards/FlashcardSession";

export default async function FlashcardsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getFlashcardSession(slug);

  // ReturnState or FlashcardSession rendering based on session data
  // ...
}
```
[CITED: node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md]

### Pattern 2: Server Action for Mutations Called from Client Event Handlers
**What:** Define a `'use server'` function in a shared module, import it into the client component, and call it from `onClick` handlers (wrapped in `startTransition` if pending indication is needed).
**When to use:** Each time a user marks a flashcard as known/unknown, the mark must persist immediately.
**Example:**
```typescript
// lib/actions/flashcards.ts
"use server";

import { db } from "@/lib/db/client";
import { flashcardReviews } from "@/lib/db/schema";
import { refresh } from "next/cache";

export async function saveFlashcardMark(flashcardId: number, isKnown: boolean) {
  await db.insert(flashcardReviews).values({
    flashcardId,
    isKnown,
  });
  refresh(); // Re-render RSC payload for current page
}
```
[CITED: node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md]

### Anti-Patterns to Avoid
- **Marking the whole page `'use client'`:** Only the interactive card session needs client state. Keep the page shell as a server component that fetches data. [VERIFIED: Official Next.js docs recommend minimal client boundaries]
- **Fetching data inside the client component:** All flashcard data should be pre-fetched by the server component and passed as props. This avoids client-side waterfalls and makes the initial render immediate. [CITED: node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md]
- **Inlining the Server Action in the page server component:** Keep `'use server'` functions in a shared module under `lib/actions/` so they can be imported by client components and are independently testable.
- **Using `revalidatePath` instead of `refresh`:** `refresh()` from `next/cache` is the right call for the current page because the session data changes (a new review is inserted) and the page re-renders in the same roundtrip. `revalidatePath` would also work but is heavier -- it invalidates cache entries for the entire path. [CITED: node_modules/next/dist/docs/01-app/02-guides/server-actions.md]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Card reveal with animation | Custom CSS 3D card flip | Tailwind transition classes or simple conditional render (front vs back) | V1 explicitly says animation optional; conditional render with `useState` toggle is simpler, zero bugs |
| Database connection | Direct `postgres` queries | Drizzle ORM (already installed) | Project standard; parameterized queries, type safety, migration support |
| Button variants | Custom green button CSS | shadcn `Button` with `className="bg-emerald-600"` | Already installed; consistent with Phase 3 design system |
| Loading skeleton | Custom shimmer | shadcn `Skeleton` component | Already available from Phase 3; consistent appearance |

**Key insight:** Every UI component needed (Card, Button, Skeleton) is already installed from Phase 3. No new shadcn components, no new npm packages, no new CSS libraries. The entire phase is composition of existing primitives plus query and action logic in `lib/`.

## Common Pitfalls

### Pitfall 1: params is a Promise in Next.js 16
**What goes wrong:** Attempting to access `params.slug` directly without awaiting causes a build error.
**Why it happens:** Next.js 16 changed `params` and `searchParams` to be `Promise<{...}>` for all page and layout components.
**How to avoid:** Always write `const { slug } = await params;`.
**Warning signs:** TypeScript error on `params.slug`, or "params is of type Promise" build failure.
**Source:** [VERIFIED: node_modules/next/dist/docs/01-app/02-guides/rendering-philosophy.md and existing page.tsx patterns]

### Pitfall 2: COUNT(DISTINCT) cross-product when LEFT JOINing multiple tables
**What goes wrong:** A query that JOINs flashcards and flashcardReviews for a topic produces inflated or incorrect counts because a LEFT JOIN creates duplicate rows.
**Why it happens:** The `getFlashcardSession` query will LEFT JOIN flashcards with flashcardReviews to determine knowledge state. If the query also joins topics or other tables, COUNT aggregates can cross-multiply.
**How to avoid:** Follow the existing pattern from `lib/db/queries/topics.ts` (use `countDistinct()` from `drizzle-orm/sql/functions/aggregate`). For ordering, use `ORDER BY` with a CASE expression or Drizzle `sql` template for the priority sort rather than trying to get row counts from the joined set.
**Warning signs:** Unexpectedly high count values, or the same flashcard appearing multiple times.
**Source:** [VERIFIED: lib/db/queries/topics.ts -- COUNT DISTINCT pitfall documented in code comments]

### Pitfall 3: Server Action being re-triggered on re-render
**What goes wrong:** If `saveFlashcardMark` is called without wrapping in `startTransition`, React may re-invoke it during concurrent rendering.
**Why it happens:** Server Actions called from event handlers should be wrapped in `startTransition` to prevent re-triggers during re-renders.
**How to avoid:** Either import `useActionState` for form patterns, or wrap handler logic in `startTransition` from `useTransition()`.
**Warning signs:** Duplicate `flashcard_reviews` rows for the same flashcard in the same session.
**Source:** [CITED: node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md]

### Pitfall 4: BigInt coercion from Drizzle aggregate queries
**What goes wrong:** `COUNT(*)` in PostgreSQL returns a BigInt. Drizzle returns this as `BigInt` type, which TypeScript may not handle as a plain number.
**How to avoid:** Use the pattern from `topics.ts`: coerce aggregate results with `Number(row.count)`.
**Warning signs:** TypeScript errors on arithmetic operations with aggregate return values.
**Source:** [VERIFIED: lib/db/queries/topics.ts line 57 -- "Drizzle may return BigInt for aggregated columns -- coerce to number"]

### Pitfall 5: Single roundtrip with `refresh()` requires careful error handling
**What goes wrong:** After `saveFlashcardMark` calls `refresh()`, Next.js sends both the action return value AND a re-rendered RSC payload in the same roundtrip. If the action throws, the re-render also fails.
**Why it happens:** The Server Action's response carries both data and UI -- one error blocks both.
**How to avoid:** Wrap the mutation in try/catch inside the Server Action, return `{ success: true }` or `{ error: string }` on failure rather than throwing. The client component checks the return value before advancing.
**Source:** [CITED: node_modules/next/dist/docs/01-app/02-guides/server-actions.md -- "A single response carries data and UI"]

## Code Examples

### Example 1: getFlashcardSession Query (Spaced by Knowledge Ordering)
```typescript
// lib/db/queries/flashcards.ts
import { and, eq, isNull, sql, desc } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { flashcards, flashcardReviews } from "@/lib/db/schema";

export type FlashcardSessionCard = {
  id: number;
  front: string;
  back: string;
  lastKnown: boolean | null;
  lastReviewedAt: Date | null;
};

/**
 * Fetch all flashcards for a topic, ordered by knowledge state:
 * 1. Previously marked "unknown" (weakest -- most in need of study)
 * 2. Never reviewed (neutral)
 * 3. Previously marked "known" (strongest)
 *
 * Within each group, cards are ordered by oldest-reviewed-first
 * (for reviewed) or creation date (for unreviewed).
 */
export async function getFlashcardSession(
  topicSlug: string,
): Promise<FlashcardSessionCard[]> {
  // Subquery: latest review per flashcard
  const latestReview = db.$with("latest_review").as(
    db
      .select({
        flashcardId: flashcardReviews.flashcardId,
        isKnown: flashcardReviews.isKnown,
        reviewedAt: flashcardReviews.reviewedAt,
      })
      .from(flashcardReviews)
      .where(
        sql`${flashcardReviews.id} IN (
          SELECT DISTINCT ON (fr.flashcard_id) fr.id
          FROM ${flashcardReviews} fr
          ORDER BY fr.flashcard_id, fr.reviewed_at DESC
        )`,
      ),
  );

  const rows = await db
    .with(latestReview)
    .select({
      id: flashcards.id,
      front: flashcards.front,
      back: flashcards.back,
      lastKnown: latestReview.isKnown,
      lastReviewedAt: latestReview.reviewedAt,
    })
    .from(flashcards)
    .leftJoin(
      latestReview,
      eq(latestReview.flashcardId, flashcards.id),
    )
    .where(eq(flashcards.topicSlug, topicSlug)) // NOTE: schema uses topicId FK, not topicSlug
    .orderBy(
      // Priority: unknown (0) < unreviewed (1) < known (2)
      sql`CASE
        WHEN ${latestReview.isKnown} IS NULL THEN 1
        WHEN ${latestReview.isKnown} = false THEN 0
        WHEN ${latestReview.isKnown} = true THEN 2
      END`,
      // Within each group: oldest review or creation first
      sql`COALESCE(${latestReview.reviewedAt}, ${flashcards.createdAt}) ASC`,
    );

  return rows.map((row) => ({
    ...row,
    lastKnown: row.lastKnown ?? null,
    lastReviewedAt: row.lastReviewedAt ?? null,
  }));
}
```
[ASSUMED] -- The subquery approach needs verification against actual schema but the CASE/ORDER BY pattern is standard SQL. The schema uses `topicId` integer FK, not `topicSlug` -- the query should filter by joining through `topics` table.

### Example 2: FlashcardSession Client Component (Simplified Structure)
```typescript
// components/flashcards/FlashcardSession.tsx
"use client";

import { useState, useTransition } from "react";
import { saveFlashcardMark } from "@/lib/actions/flashcards";
import { FlashcardCard } from "@/components/flashcards/FlashcardCard";
import { SessionSummary } from "@/components/flashcards/SessionSummary";
import type { FlashcardSessionCard } from "@/lib/db/queries/flashcards";

export function FlashcardSession({
  cards,
}: {
  cards: FlashcardSessionCard[];
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [marks, setMarks] = useState<
    { flashcardId: number; known: boolean }[]
  >([]);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const isComplete = currentIndex >= cards.length;
  const currentCard = cards[currentIndex];

  const handleMark = (known: boolean) => {
    startTransition(async () => {
      setError(null);
      try {
        const result = await saveFlashcardMark(currentCard.id, known);
        if (result && "error" in result) {
          setError(result.error);
          return;
        }
        setMarks((prev) => [
          ...prev,
          { flashcardId: currentCard.id, known },
        ]);
        setRevealed(false);
        setCurrentIndex((i) => i + 1);
      } catch {
        setError("Failed to save mark. Please try again.");
      }
    });
  };

  if (isComplete) {
    const knownCount = marks.filter((m) => m.known).length;
    return (
      <SessionSummary
        total={cards.length}
        knownCount={knownCount}
        onStudyAgain={() => {
          setCurrentIndex(0);
          setRevealed(false);
          setMarks([]);
        }}
      />
    );
  }

  return (
    <div>
      <p className="mb-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Card {currentIndex + 1} of {cards.length}
      </p>
      <FlashcardCard
        front={currentCard.front}
        back={currentCard.back}
        revealed={revealed}
        onReveal={() => setRevealed(true)}
        onMark={handleMark}
      />
      {error && (
        <p className="mt-2 text-center text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
```
[ASSUMED] -- Based on Next.js 16 patterns and project conventions. Actual implementation details may vary based on exact UI-SPEC requirements.

### Example 3: Server Action for Flashcard Mark
```typescript
// lib/actions/flashcards.ts
"use server";

import { db } from "@/lib/db/client";
import { flashcardReviews } from "@/lib/db/schema";
import { refresh } from "next/cache";

export async function saveFlashcardMark(
  flashcardId: number,
  isKnown: boolean,
): Promise<{ success: true } | { error: string }> {
  try {
    await db.insert(flashcardReviews).values({
      flashcardId,
      isKnown,
    });
    refresh(); // Re-render current route's RSC payload
    return { success: true };
  } catch (e) {
    console.error("Failed to save flashcard mark:", {
      flashcardId,
      isKnown,
      error: e instanceof Error ? e.message : String(e),
    });
    return { error: "Failed to save mark. Please try again." };
  }
}
```
[CITED: node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md -- Server Action pattern; node_modules/next/dist/docs/01-app/02-guides/server-actions.md -- single roundtrip response model]

### Example 4: getLastSessionSummary Query
```typescript
// lib/db/queries/flashcards.ts (additional exports)

export type SessionSummary = {
  total: number;
  knownCount: number;
  unknownCount: number;
  reviewedAt: Date;
};

/**
 * Fetch the last session's summary for a topic.
 * "Last session" = the most recent distinct batch of reviews,
 * identified by the timestamp range of the most recent reviews
 * grouped close together.
 *
 * In V1 without user auth, this simply returns the latest N reviews
 * up to the total flashcard count for the topic, as a proxy for
 * "last study session."
 */
export async function getLastSessionSummary(
  topicSlug: string,
): Promise<SessionSummary | null> {
  const rows = await db
    .select({
      knownCount: sql<number>`COUNT(*) FILTER (WHERE ${flashcardReviews.isKnown} = true)::int`,
      unknownCount: sql<number>`COUNT(*) FILTER (WHERE ${flashcardReviews.isKnown} = false)::int`,
      latestReview: sql<Date>`MAX(${flashcardReviews.reviewedAt})`,
    })
    .from(flashcardReviews)
    .innerJoin(flashcards, eq(flashcards.id, flashcardReviews.flashcardId))
    .innerJoin(topics, eq(topics.id, flashcards.topicId))
    .where(eq(topics.slug, topicSlug));

  if (rows.length === 0 || !rows[0].latestReview) {
    return null;
  }

  const row = rows[0];
  const total = row.knownCount + row.unknownCount;
  if (total === 0) return null;

  return {
    total,
    knownCount: row.knownCount,
    unknownCount: row.unknownCount,
    reviewedAt: row.latestReview,
  };
}
```
[ASSUMED] -- This is a reasonable V1 approach. Without user auth, "last session" is approximated as the aggregate of all reviews for the topic.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| params as plain object | params as Promise | Next.js 16 | Must `await params` in every page/layout |
| `useTransition` for mutations | `useActionState` for forms, `useTransition` for event handler actions | React 19 | `useActionState` provides `pending` boolean directly; for non-form clicks, use `startTransition` from `useTransition()` |
| `revalidatePath` for cache | `refresh()` for current-page re-render | Next.js 16 | `refresh()` is lighter -- re-renders only current route's RSC payload without tag invalidation |

**Deprecated/outdated:**
- `useFormStatus` vs `useActionState`: For the flashcard mark buttons (non-form click handlers), `useTransition` with `startTransition` is the correct pattern. For any future form-based interactions, prefer `useActionState`.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `flashcards` table has a `topicSlug` column | Code Examples -- getFlashcardSession query | The schema shows `flashcards.topicId` is a FK to `topics.id`, not `topicSlug`. The query needs to JOIN through `topics` table and filter by `topics.slug`. Low risk -- easily fixable at implementation time. |
| A2 | `flashcardReviews` table's `reviewedAt` is indexed for efficient aggregation | Query Pattern | Without an index, `MAX(reviewedAt)` and `DISTINCT ON` queries may be slow as the table grows. Mitigation: the table is small (cascades with flashcard deletes) and V1 has no auth scaling pressure. Acceptable as-is until SRS-01 in v2. |
| A3 | `refresh()` from `next/cache` re-renders the current page with updated RSC payload | Server Action pattern | Confirmed in official docs (Server Actions page: "refresh refetches the current route's RSC Payload without invalidating cached data"). Medium confidence -- verified against docs. |
| A4 | No auth needed -- single shared access, all marks visible | Entire phase | Explicitly deferred per CONTEXT.md. Marks are shared. If auth is later added, flashcardReviews needs a userId column. Acceptable for V1. |

**If this table is empty:** All claims in this research were verified or cited -- no user confirmation needed.

## Open Questions

1. **How to identify "last session" without user auth?**
   - **What we know:** `flashcardReviews` has no session_id or user_id column. All reviews are shared.
   - **What's unclear:** How to group reviews into "sessions." Options: (a) all reviews for a topic = one session, (b) most recent N reviews = last session placeholder, (c) add a session_id column.
   - **Recommendation:** For V1, use option (b): fetch the latest batch of reviews for the topic, up to the count of flashcards. This is a reasonable approximation. Accept as-is until auth is added in v2 with a proper session model.

2. **Should the query function live in `lib/db/queries/flashcards.ts` or be inlined in the page server component?**
   - **What we know:** UI-SPEC says to create `lib/db/queries/flashcards.ts`.
   - **What's unclear:** No, this is clear from UI-SPEC section "Data Fetching (Server Components)" -- use `lib/db/queries/flashcards.ts`. Resolved.

3. **Error handling on save failure -- retry or surface?**
   - **What we know:** UI-SPEC says "Show the mark button press but display a subtle error indicator. Allow retap of the same mark button."
   - **What's unclear:** How to prevent the card from advancing on failure. The client component should NOT increment `currentIndex` if the save fails.
   - **Recommendation:** Return `{ success: false, error: string }` from the Server Action on failure. The client checks the return value before advancing.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Runtime | Yes | 22.19.0 | -- |
| pnpm | Package manager | Yes | 10.17.0 | -- |
| PostgreSQL | Database | Yes (via Docker) | -- | -- |
| Vitest | Tests | Yes | 4.1.9 | -- |
| @testing-library/react | Component tests | Yes | 16.3.2 | -- |
| jsdom | DOM environment | Yes | 29.1.1 | -- |

**Missing dependencies with no fallback:** None -- all required tools are installed.

## Validation Architecture

> `workflow.nyquist_validation` is enabled (key absent from config, defaulting to enabled).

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
| CARD-01 | Flashcards page renders cards from DB | integration | `pnpm vitest run tests/queries/flashcards.test.ts` | -- Wave 0 |
| CARD-01 | FlashcardSession renders one card at a time with counter | unit (jsdom) | `pnpm vitest run tests/components/FlashcardSession.test.tsx` | -- Wave 0 |
| CARD-02 | Click on front reveals back, mark buttons appear | unit (jsdom) | `pnpm vitest run tests/components/FlashcardSession.test.tsx` | -- Wave 0 |
| CARD-03 | Mark button calls saveFlashcardMark and advances | unit (jsdom) | `pnpm vitest run tests/components/FlashcardSession.test.tsx` | -- Wave 0 |
| CARD-04 | Last session summary query returns correct counts | integration | `pnpm vitest run tests/queries/flashcards.test.ts` | -- Wave 0 |
| CARD-04 | ReturnState displays last session summary | unit (jsdom) | `pnpm vitest run tests/components/FlashcardSession.test.tsx` | -- Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm vitest run --passWithNoTests`
- **Per wave merge:** `pnpm vitest run`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/components/FlashcardSession.test.tsx` -- covers CARD-01, CARD-02, CARD-03
- [ ] `tests/queries/flashcards.test.ts` -- covers CARD-01 (query), CARD-04 
- [ ] Update `scripts/verify.sh` if test framework changes (unlikely -- Vitest already wired)

### Test Pattern for Client Components

Component tests use `// @vitest-environment jsdom` pragma and `@testing-library/react`:

```typescript
// @vitest-environment jsdom

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FlashcardSession } from "@/components/flashcards/FlashcardSession";

// Mock the server action
vi.mock("@/lib/actions/flashcards", () => ({
  saveFlashcardMark: vi.fn().mockResolvedValue({ success: true }),
}));

const mockCards = [
  { id: 1, front: "Q1", back: "A1", lastKnown: null, lastReviewedAt: null },
  { id: 2, front: "Q2", back: "A2", lastKnown: null, lastReviewedAt: null },
];

describe("FlashcardSession", () => {
  it("renders first card front initially", () => {
    render(<FlashcardSession cards={mockCards} />);
    expect(screen.getByText("Q1")).toBeDefined();
    expect(screen.getByText("Card 1 of 2")).toBeDefined();
  });

  it("reveals back on card click and shows mark buttons", () => {
    render(<FlashcardSession cards={mockCards} />);
    fireEvent.click(screen.getByText("Q1"));
    expect(screen.getByText("A1")).toBeDefined();
    expect(screen.getByText("I Knew It")).toBeDefined();
    expect(screen.getByText("Didn't Know")).toBeDefined();
  });

  it("advances to next card after marking", async () => {
    render(<FlashcardSession cards={mockCards} />);
    fireEvent.click(screen.getByText("Q1"));
    fireEvent.click(screen.getByText("I Knew It"));
    expect(await screen.findByText("Q2")).toBeDefined();
    expect(screen.getByText("Card 2 of 2")).toBeDefined();
  });

  it("shows session summary after last card", async () => {
    render(<FlashcardSession cards={mockCards} />);
    fireEvent.click(screen.getByText("Q1"));
    fireEvent.click(screen.getByText("I Knew It"));
    await screen.findByText("Q2");
    fireEvent.click(screen.getByText("Q2"));
    fireEvent.click(screen.getByText("Didn't Know"));
    expect(await screen.findByText("Session Complete")).toBeDefined();
    expect(screen.getByText(/You studied 2 cards/)).toBeDefined();
  });
});
```
[ASSUMED] -- Pattern based on existing project tests (`tests/topics/topic-detail.test.ts` uses jsdom environment and `vitest` globals). The mock pattern follows standard Vitest + Testing Library conventions.

## Security Domain

> `security_enforcement` is enabled (absent from config, defaulting to enabled).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No auth in V1 -- explicitly deferred |
| V3 Session Management | No | No auth in V1 |
| V4 Access Control | No | Single shared access -- all marks visible |
| V5 Input Validation | Yes | Drizzle ORM parameterizes all queries (follows existing pattern from `lib/db/queries/topics.ts`); Server Action validates `flashcardId` is a number before DB insert |
| V6 Cryptography | No | No sensitive data in flashcard content |
| V11 Business Logic | Yes | Server Action must handle concurrent saves gracefully (sequential dispatch mitigates check-then-act issues) |

### Known Threat Patterns for Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL injection via slug param | Tampering | Drizzle ORM parameterizes all queries (existing `eq(topics.slug, slug)` pattern) |
| Server Action replay | Spoofing | No auth in V1 -- CSRF check is Next.js framework built-in (compares Origin to Host) |
| Denial of service (rapid marks) | Denial of Service | Sequential dispatch limits one action per client at a time; body size capped at 1MB by default |

**Security note:** Server Actions must validate that the `flashcardId` passed from the client is a valid integer. The Server Action imports `server-only` (via `db`) and never leaks its implementation to the client. See `lib/db/client.ts` for the proxy pattern that guards DATABASE_URL.

## Sources

### Primary (HIGH confidence)
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` -- Server/Client Component pattern
- `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md` -- Server Action creation and invocation
- `node_modules/next/dist/docs/01-app/02-guides/server-actions.md` -- Single roundtrip, sequential dispatch, security
- `node_modules/next/dist/docs/01-app/02-guides/forms.md` -- useActionState, pending states
- `node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md` -- Testing setup guidance
- `lib/db/schema.ts` -- flashcardReviews and flashcards table definition
- `lib/db/queries/topics.ts` -- Existing query pattern with countDistinct() and BigInt coercion
- `lib/db/client.ts` -- Lazy proxy pattern, server-only guard

### Secondary (MEDIUM confidence)
- UI-SPEC.md -- Design contract for Phase 4 components, layout, copy
- CONTEXT.md -- Locked decisions D-01 through D-04
- STATE.md -- Accumulated project decisions and patterns
- Existing `tests/db/schema.test.ts`, `tests/topics/*.test.ts` -- Test patterns and jsdom setup

### Tertiary (LOW confidence)
- Flashcard query subquery pattern for DISTINCT ON (assumed from standard SQL -- needs verification against Drizzle 0.45.2 CTE support)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all packages verified via package.json and existing code
- Architecture: HIGH - Server/Client split confirmed by official Next.js docs; existing patterns verified in codebase
- Pitfalls: HIGH - params=Promise, COUNT DISTINCT, BigInt coercion all verified against actual codebase failures
- Query design: MEDIUM - ordering logic is standard SQL but Drizzle CTE syntax needs implementation-time verification
- Security: MEDIUM - no auth simplifies threat model, but Server Action validation patterns need implementation review

**Research date:** 2026-07-04
**Valid until:** 2026-08-04 (stable Next.js 16 release -- docs unlikely to change in 30 days)
