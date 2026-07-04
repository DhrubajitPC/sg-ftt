---
phase: 03-topic-browsing
plan: 02
subsystem: topic-browsing
tags: [topics, home, cards, server-components]
requires: []
provides: [topics-list-page]
affects: [app/page.tsx, app/topics/]
tech-stack:
  added: []
  patterns:
    - Async server component pages with data fetching in page.tsx
    - Server component composition (page -> grid -> card)
    - Skeleton loading via loading.tsx Suspense boundary
    - shadcn UI v4 Button (Base UI render prop) + Card + Skeleton
    - lucide-react icons (BookOpen, HelpCircle)
key-files:
  created:
    - app/topics/page.tsx
    - app/topics/loading.tsx
    - components/TopicCard.tsx
    - components/TopicGrid.tsx
    - components/SkeletonCard.tsx
  modified:
    - app/page.tsx
decisions:
  - "Home page uses shadcn Button with Base UI render prop for the Browse Topics CTA link (shadcn v4 uses @base-ui/react, not Radix asChild)"
  - "TopicCard wraps entire card in a Next.js Link for full-card clickability without a separate 'View Topic' button"
  - "SkeletonCard uses a static array (SKELETON_KEYS) for stable map keys to satisfy Biome noArrayIndexKey lint"
metrics:
  duration: "~15 minutes"
  tasks: 3 of 3
  files: 6 (5 created, 1 modified)
  commits: 3
status: complete
---

# Phase 03, Plan 02: Topic List Page with Card Grid Summary

Home page updated with SG-FTT branding and Browse Topics CTA. /topics route renders a responsive card grid of all 9 FTT topics with content counts, loading skeleton, and empty state.

## What Was Built

### Home Page (app/page.tsx — modified)

Replaced Next.js boilerplate with the SG-FTT welcome page:
- Hero heading: "Prepare for the Singapore Final Theory Test"
- Subtitle describing topic-wise learning with flashcards and quizzes
- "Browse Topics" CTA button (blue-600) linking to /topics via Base UI `render` prop
- Feature list: topic-wise learning, interactive flashcards, practice quizzes
- All server component — no `'use client'`

### Components (components/ — new)

**TopicCard.tsx** — Server component rendering a clickable card for each topic:
- Full card wrapped in Next.js Link to `/topics/{slug}`
- Topic name (text-xl font-semibold, line-clamp-2)
- Description (text-base text-zinc-600, line-clamp-3); empty div spacer when null
- Metadata row: BookOpen icon + flashcardCount + " flashcards", HelpCircle icon + questionCount + " questions"
- Hover: shadow-md + blue-300 border accent; focus-visible ring for keyboard nav

**TopicGrid.tsx** — Server component with empty + content states:
- Empty state: centered "No topics yet" heading + body text
- Content state: responsive grid (grid-cols-1 sm:2 lg:3) with gap-4/lg:gap-6

**SkeletonCard.tsx** — Shimmer placeholder matching TopicCard dimensions:
- Title skeleton (h-6 w-3/4), 2 description lines, 2 metadata badges
- Uses shadcn Skeleton component with animate-pulse

### Route (app/topics/ — new)

**page.tsx** — Async server component:
- Fetches data via `getTopicsWithCounts()` (COUNT(DISTINCT) query from Phase 03-01)
- Breadcrumb: Home (blue link) / Topics (plain text)
- H1: "All Topics" (text-3xl), subtitle: "Select a topic to study or test your knowledge."
- Renders TopicGrid with fetched topics
- Statically prerendered (/topics route is ○ static)

**loading.tsx** — Skeleton grid with 6 SkeletonCard components:
- Title/subtitle shimmer bars
- Responsive grid matching page layout

## Verification Results

| Check | Status |
|-------|--------|
| `pnpm biome check app/ components/` | Passed — no errors |
| `pnpm vitest run tests/topics/topic-list.test.ts` | Passed — 4 todo tests skipped |
| `pnpm build` (no DATABASE_URL) | Passed — compiled in 1.5s |
| File existence (6 files) | All present |
| No `'use client'` in any component | Confirmed — all server components |

## Deviations from Plan

### Plan vs Implementation

**1. Button asChild → render prop (adjustment)**
- **Plan said:** Use `<Button asChild><Link href="/topics">Browse Topics</Link></Button>`
- **Implemented:** `<Button render={<Link href="/topics" />}>Browse Topics</Button>`
- **Reason:** shadcn v4 uses @base-ui/react/button, not Radix. Base UI's polymorphic rendering uses the `render` prop, not `asChild`. The plan was written assuming Radix-style API.
- **Correctness:** Equivalent behavior — Button renders as a Link element with all Button styling.

**2. SkeletonCard key pattern (adjustment)**
- **Plan said:** `Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)`
- **Implemented:** `SKELETON_KEYS.map((i) => <SkeletonCard key={i} />)` with `SKELETON_KEYS` as a module-level constant
- **Reason:** Biome lint `noArrayIndexKey` flags the map callback index parameter directly. Extracting to a pre-computed array avoids the lint while keeping the same 6-card skeleton grid.

### Auto-fixed Issues

None — plan executed without bugs, missing features, or blocking issues.

## Known Stubs

None found. All components render actual data from the database query. The empty state ("No topics yet") is intentional design per UI-SPEC, not a placeholder stub.

## Threat Flags

None found. This plan introduces server-rendered content only — no new network endpoints, auth paths, or file access patterns at trust boundaries.

## Self-Check: PASSED

All 6 created/modified files verified on disk. All 3 commits confirmed in git log. Build and lint pass.
