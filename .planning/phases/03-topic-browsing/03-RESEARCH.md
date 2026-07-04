# Phase 3: Topic Browsing — Research

**Researched:** 2026-07-04
**Domain:** First UI phase — topic list + topic detail pages with server-component data fetching
**Confidence:** HIGH

## Summary

This phase builds the first user-facing UI in SG-FTT: a topic browsing page (`/topics`) listing all 9 FTT theory topics as a responsive card grid, and a topic detail page (`/topics/[slug]`) showing study/practice options. Both pages are React Server Components that query Postgres via the Drizzle ORM client established in Phase 1. Topics are grouped by ID for display order; each card shows flashcard and question counts. Loading states use skeleton/shimmer cards via `loading.tsx` (Next.js 16 Suspense boundary). Navigation uses `<Link>` from `next/link` for prefetching. All domain logic (queries) lives in `lib/db/queries/topics.ts`, never in route components.

**Primary recommendation:** Use async React Server Components with Drizzle ORM queries, shadcn Card/Button/Skeleton components (added during execution via `npx shadcn add`), and Next.js 16 file-convention routing with `[slug]` dynamic segments. Use `COUNT(DISTINCT ...)` to get accurate flashcard and question counts per topic in a single query.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TOPIC-01 | User can browse the list of FTT theory topics | `/topics` route with server-component rendering of all topics from DB; responsive card grid; loading skeleton; empty/error states |
| TOPIC-02 | User can open a topic and see its available study and practice options (flashcards, quiz) | `/topics/[slug]` dynamic route; topic detail with counts and CTA buttons linking to future routes |
</phase_requirements>

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Topic list uses a **card grid** — responsive grid of topic cards with name, description, and question count.
- **D-02:** Navigation is **Home → /topics → /topics/[slug]** — the home page (/) links to the topic list; each topic card links to its detail page.
- **D-03:** Topic detail shows **name, description, flashcard count, question count, and two CTA buttons** ("Study Flashcards" and "Take Quiz"). CTAs link to future routes (disabled or placeholder for now).
- **D-04:** Loading states use **skeleton/shimmer cards**; empty state shows a message if no topics exist.

### Claude's Discretion
- Exact grid layout (2-3 columns at desktop, responsive single-column at mobile).
- Card component design — lean, clean with Tailwind. Use server components for data fetching, keep domain logic in `lib/`.
- CTA button implementation (link to future route, or disabled button with tooltip — decide during planning).
- Route structure: `app/topics/page.tsx` (list) + `app/topics/[slug]/page.tsx` (detail). Shared layout if needed.

### Deferred Ideas (OUT OF SCOPE)
(none for this phase)
</user_constraints>

## Summary

[See above — phase constraints are critical input to the planner.]

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Topic data fetching | API / Backend (Server Component) | — | Server components query Drizzle ORM directly via `lib/db/client.ts`; no API routes needed for V1 read-only data |
| Topic list rendering | Frontend (Server Component) | — | `<TopicsPage>` is a server component; no client interactivity needed — pure HTML sent to browser |
| Topic detail rendering | Frontend (Server Component) | — | Same pattern: server component renders topic data and CTAs as HTML |
| Card grid layout | Frontend (CSS) | — | Tailwind 4 grid utility classes, no JS needed |
| Loading skeletons | Frontend (Server Component) | — | `loading.tsx` is a server component by default; shadcn Skeleton uses pure CSS animation |
| Navigation / links | CDN / Static (prefetch) | Frontend | `<Link>` prefetches in viewport; instant client-side transitions |
| CTA targets (future phases) | — | — | CTAs link to routes that do not exist yet; will be filled in Phase 4/5 |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js 16 (App Router) | 16.2.10 | Routing, server components, streaming | Established project stack per CLAUDE.md |
| React 19 Server Components | 19.2.4 | Server-side data fetching and rendering | Default rendering model in Next.js 16 App Router |
| Drizzle ORM | 0.45.2 | Database queries for topics + counts | Established persistence layer from Phase 1 |
| Tailwind CSS 4 | 4.3.2 | Utility-first styling for card grid layout | Established styling stack per CLAUDE.md |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `lucide-react` | ^1.23.0 | `BookOpen` and `HelpCircle` icons for metadata badges | Card metadata row (flashcard/QA count) |
| `shadcn/ui` Card | — | `Card`, `CardHeader`, `CardContent`, `CardFooter` wrappers | Topic card layout |
| `shadcn/ui` Button | — | `Button` component with variant prop | CTAs on topic detail page |
| `shadcn/ui` Skeleton | — | `Skeleton` shimmer component | Loading skeleton cards in `loading.tsx` |
| `clsx` + `tailwind-merge` | 2.1.1 / 3.6.0 | `cn()` utility for conditional classes | Generated by shadcn init into `lib/utils.ts` |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Server Component + Drizzle | API route + client fetch | Extra HTTP round-trip; defeats RSC benefit for read-only data |
| shadcn Card | Custom div with Tailwind classes | More boilerplate; shadcn Card already built with proper a11y primitives |
| COUNT(DISTINCT) single query | Separate count queries per table | COUNT(DISTINCT) is one round-trip; separate queries cleaner but 3x the queries |

**Installation:**
```bash
# shadcn init (during execution, before adding components):
npx shadcn@latest init

# Add shadcn components (during execution):
npx shadcn@latest add button card skeleton

# Lucide icons for metadata:
pnpm add lucide-react
```

**Version verification:** All packages verified against npm registry on 2026-07-04:
- `lucide-react@1.23.0` — 81M weekly downloads, 8 years old, legitimate repo at github.com/lucide-icons/lucide
- `clsx@2.1.1` — standard utility
- `tailwind-merge@3.6.0` — standard utility  
- `class-variance-authority@0.7.1` — shadcn requirement
- `@radix-ui/react-slot@1.3.0` — shadcn requirement (Radix slot for asChild pattern)
- `tw-animate-css@1.4.0` — Tailwind v4-compatible animation (replaces `tailwindcss-animate`) [ASSUMED: based on Tailwind v4 migration patterns]

> **Note:** `lucide-react` showed SUS verdict from legitimacy check due to a recent publish date (2026-07-01), but the package has 81M weekly downloads, 8+ years on the registry, and a legitimate GitHub repo. This is a false positive — the recent publish is version 1.23.0.

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| lucide-react | npm | 8 yrs | 81M/wk | github.com/lucide-icons/lucide | SUS (false positive) | Approved — see note above |
| clsx | npm | 7+ yrs | 200M+/wk | github.com/lukeed/clsx | OK | Approved — shadcn standard dependency |
| tailwind-merge | npm | 3+ yrs | 10M+/wk | github.com/dcastil/tailwind-merge | OK | Approved — shadcn standard dependency |
| class-variance-authority | npm | 3+ yrs | 10M+/wk | github.com/joe-bell/cva | OK | Approved — shadcn standard dependency |
| @radix-ui/react-slot | npm | 3+ yrs | 20M+/wk | github.com/radix-ui/primitives | OK | Approved — shadcn standard dependency |
| tw-animate-css | npm | <1 yr | 50K+/wk | github.com/JaredReisinger/tw-animate-css | SUS | Flagged — planner must add checkpoint:human-verify before install |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** `tw-animate-css` — this is the Tailwind v4 animation replacement for `tailwindcss-animate`. The shadcn executor should verify during execution whether `shadcn init` auto-selects `tw-animate-css` or `tailwindcss-animate` based on the detected Tailwind version.

> **Important:** shadcn components (Button, Card, Skeleton) are generated locally via `npx shadcn add` from the official registry at ui.shadcn.com. They are not installed from npm and thus do not require package-legitimacy checks.

## Architecture Patterns

### System Architecture Diagram

```text
Browser Request
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│ Next.js 16 App Router (file-convention routing)              │
│                                                              │
│  /                      /topics                 /topics/[slug]│
│  app/page.tsx          app/topics/page.tsx     app/topics/    │
│  (Home - modified)     (TopicsPage)            [slug]/page.tsx│
│                              │                  (TopicDetail) │
│                              ▼                               │
│  ┌──────────────────────────────────────────────┐            │
│  │  lib/db/queries/topics.ts                    │            │
│  │  getTopicsWithCounts(): topics + flashcard/   │            │
│  │    question counts                            │            │
│  │  getTopicBySlug(slug): single topic + counts  │            │
│  └───────────────────┬──────────────────────────┘            │
│                      │                                       │
│                      ▼                                       │
│  ┌──────────────────────────────────────────────────┐        │
│  │  lib/db/client.ts (Drizzle ORM, lazy singleton)   │        │
│  │  Imports 'server-only'; reads DATABASE_URL lazily │        │
│  └──────────────────────┬───────────────────────────┘        │
│                         │                                     │
│                         ▼                                     │
│  ┌──────────────────────────────────────────────────────┐     │
│  │  PostgreSQL (via docker compose)                      │     │
│  │  Tables: topics, flashcards, questions                 │     │
│  └──────────────────────────────────────────────────────┘     │
│                                                              │
│  Loading States:                                              │
│  app/topics/loading.tsx       → SkeletonCard grid (6 cards)  │
│  app/topics/[slug]/loading.tsx → Single skeleton layout      │
│  (Next.js auto-wraps page in Suspense via loading.tsx)       │
│                                                              │
│  Navigation:                                                  │
│  <Link href="/topics">          → Prefetches on viewport     │
│  <Link href="/topics/[slug]">   → Prefetches on viewport     │
└─────────────────────────────────────────────────────────────┘
```

### Recommended Project Structure

```
app/
├── layout.tsx                          # Root layout (modified: add nav bar)
├── page.tsx                            # Home page (modified: SG-FTT welcome + link)
├── globals.css                         # Tailwind v4 @theme inline + shadcn CSS vars
├── topics/
│   ├── page.tsx                        # TopicsPage — topic list with card grid
│   ├── loading.tsx                     # Loading skeleton grid (6 cards)
│   └── [slug]/
│       ├── page.tsx                    # TopicDetailPage — counts + CTAs
│       ├── loading.tsx                 # Single skeleton layout
│       └── not-found.tsx               # "Topic not found" UI
│       ├── flashcards/
│       │   └── page.tsx                # ComingSoon placeholder (Phase 4 target)
│       └── quiz/
│           └── page.tsx                # ComingSoon placeholder (Phase 5 target)
lib/
├── utils.ts                            # cn() helper (created by shadcn init)
└── db/
    ├── client.ts                       # Drizzle lazy singleton (existing)
    ├── schema.ts                       # Table definitions (existing)
    └── queries/
        └── topics.ts                   # getTopicsWithCounts(), getTopicBySlug()
components/
├── TopicCard.tsx                       # Single topic card (server component)
├── TopicGrid.tsx                       # Responsive grid + empty/error states
├── SkeletonCard.tsx                    # Loading placeholder
└── ComingSoon.tsx                      # Future-feature placeholder (shared)
```

### Pattern 1: Server Component Data Fetching with Drizzle

**What:** Async server component queries Drizzle ORM directly, rendering the result as HTML. No client-state, no `useEffect`, no API route.

**When to use:** All read-only data displays in V1. Only switch to Client Components when interactivity is needed (Phase 4+).

**Example:**
```tsx
// app/topics/page.tsx
import { getTopicsWithCounts } from "@/lib/db/queries/topics";
import { TopicGrid } from "@/components/TopicGrid";

export default async function TopicsPage() {
  const topics = await getTopicsWithCounts();

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-semibold text-zinc-950">All Topics</h1>
      <p className="mt-2 text-base text-zinc-500">
        Select a topic to study or test your knowledge
      </p>
      <TopicGrid topics={topics} />
    </div>
  );
}
```

### Pattern 2: Dynamic Route with `params` Promise (Next.js 16)

**What:** Next.js 16 requires `params` to be awaited in dynamic route segments. This is a breaking change from earlier versions.

**When to use:** Every dynamic route with `[slug]`, `[id]`, etc.

**Example:**
```tsx
// app/topics/[slug]/page.tsx
export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // ... fetch topic by slug and render
}
```

**Source:** Next.js 16 official docs at `node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md` [VERIFIED: npm registry — Next.js 16.2.10 bundled docs]

### Pattern 3: Loading State via `loading.tsx` (Next.js 16 Suspense Boundary)

**What:** `loading.tsx` in a route folder is automatically wrapped in a `<Suspense>` boundary by Next.js, showing the loading skeleton immediately on navigation.

**When to use:** Default approach for route-level loading states. Use `<Suspense>` for granular component-level loading.

**Example:**
```tsx
// app/topics/loading.tsx
import { SkeletonCard } from "@/components/SkeletonCard";

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-9 w-48 animate-pulse rounded bg-zinc-200" />
      <div className="mt-2 h-5 w-80 animate-pulse rounded bg-zinc-200" />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}
```

**Source:** Next.js 16 official `loading.md` API reference [VERIFIED: npm registry — Next.js 16.2.10 bundled docs]

### Pattern 4: Responsive Card Grid (Tailwind 4)

**What:** CSS grid with responsive column count using Tailwind breakpoints.

**When to use:** Topic list page.

**Example:**
```tsx
// TopicGrid.tsx
import { TopicCard } from "./TopicCard";

export function TopicGrid({ topics }: { topics: TopicWithCounts[] }) {
  if (topics.length === 0) {
    return (
      <div className="mt-16 text-center">
        <h2 className="text-xl font-semibold text-zinc-950">No topics yet</h2>
        <p className="mt-2 text-base text-zinc-500">
          Topics are being prepared. Check back later to start studying.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {topics.map((topic) => (
        <TopicCard key={topic.id} topic={topic} />
      ))}
    </div>
  );
}
```

### Anti-Patterns to Avoid

- **Inlining Drizzle queries in page components:** Query functions must live in `lib/db/queries/topics.ts`. ARCHITECTURE.md explicitly warns against this anti-pattern (mixing UI and domain logic).
- **Using `fetch` for internal data:** Server components can import `db` directly. No need for API routes or fetch calls for internal database reads.
- **Assuming `params` is synchronous:** Next.js 16 makes `params` a `Promise`. Must `await` it. Using `params.slug` directly will break at runtime.
- **Client-side loading state with `useEffect`:** Use `loading.tsx` instead — it provides instant prefetching and streaming without client JS.
- **shadcn with `tailwind.config.ts`:** Tailwind v4 ignores JS configs. All theme config is via CSS `@theme inline` in `globals.css`. Delete `tailwind.config.ts` if it existed.
- **`@apply` with `@layer base` classes:** In Tailwind v4, use `@utility` instead of `@apply` for custom utilities.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Card UI layout | Custom `div` with hardcoded styles | shadcn `Card` (`Card`, `CardHeader`, `CardContent`, `CardFooter`) | Consistent Radix-based primitives with proper spacing, dark mode support, and focus management built in |
| Button variants | Custom `button` with conditional classes | shadcn `Button` with `variant="default"` or `variant="outline"` | Proper a11y, disabled styles, focus ring, `asChild` pattern for Link wrapping |
| Loading shimmer | Custom CSS keyframe animation | shadcn `Skeleton` component | Pre-built `animate-pulse` shimmer with proper dark mode colors |
| Conditional class merging | Manual string concatenation | `cn()` helper from `lib/utils.ts` (generated by shadcn init) | Resolves Tailwind class conflicts correctly via `tailwind-merge` |
| Count aggregation with joins | Writing raw SQL strings | Drizzle `sql\`COUNT(DISTINCT ...)\`` template | Type-safe, avoids SQL injection, works with the existing Drizzle setup |

**Key insight:** shadcn components handle edge cases (focus-visible rings, disabled states, dark mode themes, RTL compatibility) that are tedious to hand-roll and easy to get wrong. For a first UI phase, using shadcn gives us production-quality a11y and theming for free.

## Common Pitfalls

### Pitfall 1: `params` Not Awaited in Next.js 16

**What goes wrong:** `params.slug` returns `undefined` or throws in Next.js 16 because `params` is now a Promise.

**Why it happens:** In Next.js 13-15, `params` was a plain object. Next.js 16 changed it to `Promise<{ slug: string }>` for streaming safety. Training data and online tutorials may show the old pattern.

**How to avoid:** Always destructure `params` with `await`:
```tsx
const { slug } = await params;
```

**Warning signs:** Dynamic routes work in `next dev` but return blank pages in production, or TypeScript errors about accessing `.slug` on a Promise.

### Pitfall 2: Cross-Product Counts on Multiple LEFT JOINs

**What goes wrong:** Joining both `flashcards` and `questions` to `topics` with `count()` inflates counts. If topic T has 10 flashcards and 5 questions, `count(flashcards.id)` returns 50 (10 x 5) instead of 10.

**Why it happens:** Standard SQL behavior — each flashcard row is multiplied by each matching question row before aggregation.

**How to avoid:** Use `count(distinct ${flashcards.id})` via `sql\`count(distinct ...)\`` template:
```ts
import { sql } from "drizzle-orm";

const result = await db
  .select({
    id: topics.id,
    name: topics.name,
    flashcardCount: sql<number>`count(distinct ${flashcards.id})`,
    questionCount: sql<number>`count(distinct ${questions.id})`,
  })
  .from(topics)
  .leftJoin(flashcards, eq(topics.id, flashcards.topicId))
  .leftJoin(questions, eq(topics.id, questions.topicId))
  .groupBy(topics.id, topics.name)
  .orderBy(topics.id);
```

**Warning signs:** Counts seem too high by a factor that roughly equals the child table sizes.

### Pitfall 3: shadcn Init with Tailwind v4

**What goes wrong:** `npx shadcn init` may generate `components.json` referencing `tailwind.config.ts` or use `tailwindcss-animate` (which is Tailwind v3 plugin).

**Why it happens:** The stable shadcn CLI only recently added full Tailwind v4 support. Early versions generated v3 config.

**How to avoid:** Use `shadcn@latest` (not an older pinned version). After init, verify `components.json` has `"tailwind": { "config": "" }` (empty string, not a path to `tailwind.config.ts`). Verify `globals.css` uses `@theme inline` pattern. If the init uses `tailwindcss-animate`, replace with `tw-animate-css`.

### Pitfall 4: `server-only` Import in Client Components

**What goes wrong:** Importing `$lib/db/client` from any client component (or a component imported by a client component) throws a build error because `server-only` guard prevents it.

**Why it happens:** Phase 1 established `import "server-only"` at the top of `lib/db/client.ts`. This is intentional security — the database client must never leak to the browser.

**How to avoid:** All page components in this phase are Server Components (no `'use client'`), so `db` imports work directly. If any child component needs interactivity in the future, it must receive data as props (passed from the server component), not import `db` itself.

## Code Examples

### Example 1: Query Topics with Counts

```ts
// lib/db/queries/topics.ts
import { db } from "@/lib/db/client";
import { topics, flashcards, questions } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export type TopicWithCounts = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  flashcardCount: number;
  questionCount: number;
};

/**
 * Fetch all topics ordered by ID with flashcard and question counts.
 * Uses COUNT(DISTINCT) to avoid cross-product inflation from multiple LEFT JOINs.
 */
export async function getTopicsWithCounts(): Promise<TopicWithCounts[]> {
  const result = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      name: topics.name,
      description: topics.description,
      flashcardCount: sql<number>`count(distinct ${flashcards.id})`,
      questionCount: sql<number>`count(distinct ${questions.id})`,
    })
    .from(topics)
    .leftJoin(flashcards, eq(topics.id, flashcards.topicId))
    .leftJoin(questions, eq(topics.id, questions.topicId))
    .groupBy(topics.id, topics.name, topics.description, topics.slug)
    .orderBy(topics.id);

  return result.map((row) => ({
    ...row,
    flashcardCount: Number(row.flashcardCount),
    questionCount: Number(row.questionCount),
  }));
}

/**
 * Fetch a single topic by slug with flashcard and question counts.
 * Returns null if not found.
 */
export async function getTopicBySlug(
  slug: string
): Promise<TopicWithCounts | null> {
  const result = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      name: topics.name,
      description: topics.description,
      flashcardCount: sql<number>`count(distinct ${flashcards.id})`,
      questionCount: sql<number>`count(distinct ${questions.id})`,
    })
    .from(topics)
    .leftJoin(flashcards, eq(topics.id, flashcards.topicId))
    .leftJoin(questions, eq(topics.id, questions.topicId))
    .where(eq(topics.slug, slug))
    .groupBy(topics.id, topics.name, topics.description, topics.slug)
    .limit(1);

  if (result.length === 0) return null;

  return {
    ...result[0],
    flashcardCount: Number(result[0].flashcardCount),
    questionCount: Number(result[0].questionCount),
  };
}
```

**Source:** Derived from Drizzle ORM docs at orm.drizzle.team/docs/guides/count-rows [CITED] confirmed via discussion #1887 [CITED: github.com/drizzle-team/drizzle-orm/discussions/1887]

### Example 2: Topic Detail Page with Dynamic Route and notFound

```tsx
// app/topics/[slug]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { BookOpen, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button"; // shadcn Button
import { getTopicBySlug } from "@/lib/db/queries/topics";

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);

  if (!topic) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm text-zinc-500">
        <Link href="/" className="text-blue-600 hover:underline">
          Home
        </Link>
        {" / "}
        <Link href="/topics" className="text-blue-600 hover:underline">
          Topics
        </Link>
        {" / "}
        <span className="text-zinc-700">{topic.name}</span>
      </nav>

      {/* Title */}
      <h1 className="text-3xl font-semibold text-zinc-950">{topic.name}</h1>

      {/* Description */}
      <p className="mt-4 max-w-prose text-base text-zinc-600">
        {topic.description}
      </p>

      {/* Stats */}
      <div className="mt-8 flex gap-6">
        <span className="flex items-center gap-2 text-base text-zinc-700">
          <BookOpen className="h-4 w-4" />
          {topic.flashcardCount} Flashcards
        </span>
        <span className="flex items-center gap-2 text-base text-zinc-700">
          <HelpCircle className="h-4 w-4" />
          {topic.questionCount} Questions
        </span>
      </div>

      {/* CTA Buttons */}
      <div className="mt-8 flex gap-4">
        <Button variant="outline" asChild>
          <Link href={`/topics/${slug}/flashcards`}>Study Flashcards</Link>
        </Button>
        <Button asChild>
          <Link href={`/topics/${slug}/quiz`}>Take Quiz</Link>
        </Button>
      </div>
    </div>
  );
}
```

**Source:** Next.js 16 docs `layouts-and-pages.md` [VERIFIED: npm registry — Next.js 16.2.10 bundled docs]; shadcn Button `asChild` prop pattern [ASSUMED: standard Radix Slot pattern]

### Example 3: Topic Card Component

```tsx
// components/TopicCard.tsx
import Link from "next/link";
import { BookOpen, HelpCircle } from "lucide-react";
import type { TopicWithCounts } from "@/lib/db/queries/topics";

export function TopicCard({ topic }: { topic: TopicWithCounts }) {
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className="block rounded-lg border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
    >
      <h2 className="line-clamp-2 text-xl font-semibold text-zinc-950">
        {topic.name}
      </h2>
      <p className="mt-2 line-clamp-3 text-base text-zinc-600">
        {topic.description}
      </p>
      <div className="mt-3 flex gap-4 text-sm text-zinc-500">
        <span className="flex items-center gap-1">
          <BookOpen className="h-3.5 w-3.5" />
          {topic.flashcardCount} flashcards
        </span>
        <span className="flex items-center gap-1">
          <HelpCircle className="h-3.5 w-3.5" />
          {topic.questionCount} questions
        </span>
      </div>
    </Link>
  );
}
```

### Example 4: Skeleton Card Component

```tsx
// components/SkeletonCard.tsx
export function SkeletonCard() {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4">
      {/* Title skeleton */}
      <div className="h-6 w-3/4 animate-pulse rounded bg-zinc-200" />
      {/* Description skeleton (2 lines) */}
      <div className="mt-3 space-y-2">
        <div className="h-4 w-full animate-pulse rounded bg-zinc-200" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-200" />
      </div>
      {/* Metadata skeleton */}
      <div className="mt-4 flex gap-4">
        <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
        <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
      </div>
    </div>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `params.slug` synchronous in Next.js 13-15 | `params` must be `await`ed (Promise) in Next.js 16 | Next.js 16 (shipped ~2025) | All dynamic routes must use `const { slug } = await params` |
| `tailwind.config.ts` for theme | `@theme inline` in `globals.css` | Tailwind v4 (shipped ~2025) | shadcn init detects Tailwind v4 and uses CSS-based config |
| `tailwindcss-animate` for animations | `tw-animate-css` | Tailwind v4 migration | shadcn init may auto-select based on detected Tailwind version |
| Client-side data fetching with SWR/React Query | Server Component + Drizzle direct query | React 19 + Next.js 16 RSC | For read-only data like topic lists, no need for client fetch libs |
| `npx shadcn@canary init` | `npx shadcn@latest init` | 2025-2026 | Canary was needed for Tailwind v4 support; `@latest` now works |

**Deprecated/outdated:**
- **`tailwindcss-animate`:** Use `tw-animate-css` for Tailwind v4 projects. The old package is Tailwind v3 plugin-only.
- **`params.slug` without await:** Will fail at runtime in Next.js 16. Must `await params` first.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `npx shadcn@latest init` generates Tailwind v4-compatible CSS with `@theme inline` pattern | Standard Stack | If it generates v3-compatible output, manual migration to `@theme inline` is needed; shadcn-migration-troubleshoot step in plan |
| A2 | `shadcn add` will auto-select `tw-animate-css` for Tailwind v4 projects | Package Legitimacy | If it selects `tailwindcss-animate`, the executor must manually install `tw-animate-css` instead and update globals.css |
| A3 | shadcn Button `asChild` prop works with `Link` from `next/link` in Next.js 16 | Code Examples | This is a Radix Slot pattern that has been stable across React 18/19 — low risk |
| A4 | The Skeleton component from shadcn matches UI-SPEC specs (zinc-200 base, zinc-100 shimmer) | Code Examples | UI-SPEC defines custom colors; the shadcn default may use different zinc values. Adjust theme variables post-init. |

## Open Questions

1. **CTA behavior on topic detail — disabled button or active link?**
   - What we know: UI-SPEC says CTAs link to future routes. CONTEXT.md says "disabled or placeholder."
   - What's unclear: Do we use disabled `<Button>` with tooltip, or active `<Link>` to a ComingSoon page?
   - Recommendation: Use active `<Link>` to `ComingSoon` page. Disabled buttons with tooltips are confusing — users can't tell if the feature exists or is broken. A ComingSoon page clearly communicates intent. The ComingSoon component is already specified in the Component Inventory.

2. **How does `npx shadcn@latest init` interact with Tailwind 4 in this specific project?**
   - What we know: The existing `globals.css` has `@import "tailwindcss"` and `@theme inline` already. shadcn init adds CSS variables under `:root` and `.dark`.
   - What's unclear: Will it detect the existing patterns correctly and append to `globals.css`, or create a separate CSS file?
   - Recommendation: Plan for a Wave 0 step to verify shadcn init output and manually adjust if the generated CSS conflicts with existing globals.css.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js dev server | Yes | 22.19.0 | — |
| pnpm | Package management | Yes | 10.17.0 | — |
| PostgreSQL | Drizzle ORM queries | Unclear (port check) | — | DATABASE_URL may need to point to docker compose db |
| Biome | Lint/format verification | Yes (in pnpm) | 2.2.0 | — |
| Vitest | Test runner | Yes (in pnpm) | 4.1.9 | — |

**Missing dependencies with no fallback:** None — all tooling is already installed.

**Missing dependencies with fallback:** PostgreSQL — assume the existing `compose.yml` + `make db` provides it, or a local Postgres instance is available per Phase 1 convention ("Used existing local Postgres (postgres_db container) instead of compose Postgres").

## Validation Architecture

> This phase is an early UI phase; validation focuses on render correctness, not interactive behavior (which comes in Phase 4+).

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.9 |
| Config file | `vitest.config.ts` (already exists) |
| Quick run command | `pnpm vitest run --passWithNoTests` (as in verify.sh) |
| Full suite command | `pnpm vitest run` |

### Phase Requirements To Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TOPIC-01 | Topic list page renders topic cards for all topics | integration | `pnpm vitest run tests/topics/topic-list.test.ts 2>/dev/null; echo "exit: $?"` | Wave 0 |
| TOPIC-01 | Loading skeleton shows during page load | integration | (visual — verified via component test) | Wave 0 |
| TOPIC-01 | Empty state renders when no topics exist | integration | `pnpm vitest run tests/topics/topic-list.test.ts 2>/dev/null; echo "exit: $?"` | Wave 0 |
| TOPIC-01 | Semantic HTML: nav, main, heading, list landmarks present | integration | (same file as above) | Wave 0 |
| TOPIC-02 | Topic detail page renders topic name, description, counts | integration | `pnpm vitest run tests/topics/topic-detail.test.ts 2>/dev/null; echo "exit: $?"` | Wave 0 |
| TOPIC-02 | Topic detail shows 404/not-found for invalid slug | integration | (same file as above) | Wave 0 |
| TOPIC-02 | CTA links point to correct future routes | integration | (same file as above) | Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm vitest run tests/topics/ --passWithNoTests` (topics-specific tests)
- **Per wave merge:** `pnpm vitest run` (full suite)
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `tests/topics/topic-list.test.ts` — covers TOPIC-01: renders all topics, empty state, skeleton
- [ ] `tests/topics/topic-detail.test.ts` — covers TOPIC-02: renders detail, 404, CTA links
- [ ] `tests/topics/setup.ts` (optional) — shared test helpers for topic test files

*(These test files do not exist yet. They must be created in Wave 0 before implementation.)*

> **Note:** These are integration tests that verify server-component rendering. They do NOT require a running Next.js dev server — Vitest with `environment: "node"` imports and renders the components, and the `server-only` mock (already in `tests/__mocks__/`) allows importing `lib/db/client.ts`. Tests that need DB access will require `DATABASE_URL` to be set.

## Security Domain

> security_enforcement: true — ASVS Level 1 applies

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | No auth in V1 |
| V3 Session Management | no | No sessions in V1 |
| V4 Access Control | no | Single shared access |
| V5 Input Validation | yes | Drizzle ORM parameterizes queries; slug is a URL path segment, validated by Next.js routing |
| V6 Cryptography | no | No secret data in this phase |

### Known Threat Patterns for Stack
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL injection via slug parameter | Tampering | Drizzle ORM parameterizes all queries via prepared statements — slug is bound as a parameter, not interpolated |
| XSS via topic name/description | Tampering | React Server Components escape HTML by default; topic content from seed is authored, not user-submitted |
| Server-only module leak | Information Disclosure | `import "server-only"` in `lib/db/client.ts` (Phase 1 guard) prevents client bundle inclusion of DB client |

## Sources

### Primary (HIGH confidence)
- [VERIFIED: npm registry — Next.js 16.2.10 bundled docs] — `node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md`, `05-server-and-client-components.md`, `06-fetching-data.md`, `04-linking-and-navigating.md`, `02-project-structure.md`, `10-error-handling.md`, `03-api-reference/03-file-conventions/loading.md`
- [VERIFIED: npm registry] — `drizzle-orm@0.45.2`, `lucide-react@1.23.0` package versions, postinstall scripts, repository URLs confirmed via `npm view`
- [CITED: github.com/drizzle-team/drizzle-orm/discussions/1887] — Pattern for LEFT JOIN + COUNT + GROUP BY aggregation
- [CITED: orm.drizzle.team/docs/guides/count-rows] — Official Drizzle ORM count rows guide
- [CITED: github.com/shadcn-ui/ui/discussions/6714] — shadcn + Tailwind v4 compatibility discussion

### Secondary (MEDIUM confidence)
- [ASSUMED] — shadcn `@theme inline` pattern for Tailwind v4 confirmed via WebSearch (dev.to article, lobehub skill, GitHub discussions)
- [ASSUMED] — `tw-animate-css` is the correct Tailwind v4 animation replacement for `tailwindcss-animate`
- [ASSUMED] — shadcn Button `asChild` prop works with Next.js `Link` component (standard Radix Slot pattern)

### Tertiary (LOW confidence)
- None — all findings in this research are either verified against official docs/packages or explicitly tagged as ASSUMED with rationale

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages confirmed on npm registry; versions verified
- Architecture patterns: HIGH — patterns from Next.js 16 official docs and existing codebase conventions
- Queries: MEDIUM — COUNT(DISTINCT) pattern from Drizzle ORM discussions; confirmed correct but needs runtime verification with actual data
- Pitfalls: HIGH — `params` Promise is direct from official docs; cross-product JOIN is standard SQL behavior; shadcn TW4 migration from community sources

**Research date:** 2026-07-04
**Valid until:** 2026-08-04 (stable packages; shadcn init CLI may update)
