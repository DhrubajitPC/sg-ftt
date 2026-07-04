---
phase: 03-topic-browsing
plan: 03
subsystem: topic-browsing
tags: [topic-detail, breadcrumb, coming-soon, loading-skeleton, not-found, server-components]
requires: []
provides: [topic-detail-page, coming-soon-routes]
affects:
  - app/topics/[slug]/page.tsx
  - app/topics/[slug]/loading.tsx
  - app/topics/[slug]/not-found.tsx
  - app/topics/[slug]/flashcards/page.tsx
  - app/topics/[slug]/quiz/page.tsx
  - components/ComingSoon.tsx
tech-stack:
  added: []
  patterns:
    - Server component topic detail page with awaited params (Next.js 16)
    - Breadcrumb navigation with Home/Topics links and current-page plain text
    - Content stats row with lucide-react icons (BookOpen, HelpCircle)
    - CTA buttons using shadcn v4 Button with @base-ui/react render prop
    - Shared ComingSoon component for future route placeholders
key-files:
  created:
    - components/ComingSoon.tsx
    - app/topics/[slug]/page.tsx
    - app/topics/[slug]/loading.tsx
    - app/topics/[slug]/not-found.tsx
    - app/topics/[slug]/flashcards/page.tsx
    - app/topics/[slug]/quiz/page.tsx
  modified: []
decisions:
  - Used Button `render` prop (not `asChild`) for polymorphic link wrapping — consistent with 03-02 pattern for shadcn v4 @base-ui/react
  - ComingSoon accepts featureName as a string prop rather than rendering raw children, keeping it flexible for future feature names
metrics:
  duration: "~6 min"
  completed_date: 2026-07-04
  commits: 3
status: complete
---

# Phase 3 Plan 3: Topic Detail Page and ComingSoon Placeholders — Summary

Delivered TOPIC-02: a learner opens a topic and lands on `/topics/[slug]` showing the topic name, description, flashcard/question counts, and two CTA buttons (Study Flashcards, Take Quiz) linking to ComingSoon placeholder pages.

## Completed Tasks

### Task 1: Create ComingSoon component and ComingSoon route pages

- **Commit:** c148d8d
- **Details:**
  - Created `components/ComingSoon.tsx` — shared server component with centered layout, "Coming Soon" heading, feature-name description, and back link
  - Created `app/topics/[slug]/flashcards/page.tsx` — async server component awaiting params, renders ComingSoon with "Flashcard study"
  - Created `app/topics/[slug]/quiz/page.tsx` — same pattern with "Topic quizzes"
  - All server components — no `'use client'`
  - lucide-react already installed (from 03-01)

### Task 2: Build /topics/[slug] topic detail page

- **Commit:** b4b93b8
- **Details:**
  - Async server component with `params: Promise<{ slug: string }>` and `const { slug } = await params` (Next.js 16 pattern)
  - Calls `getTopicBySlug(slug)` — returns `TopicWithCounts | null`; calls `notFound()` on null
  - Breadcrumb: "Home / Topics / [Topic Name]" with Home and Topics as clickable blue links, topic name as plain zinc-700 text
  - Title: `topic.name` at text-3xl font-semibold
  - Description: `topic.description` at text-base max-w-prose (omitted when null)
  - Stats row: BookOpen icon + flashcard count, HelpCircle icon + question count (text-base, flex gap-6)
  - CTA buttons: "Study Flashcards" (outline variant, left-most) and "Take Quiz" (default variant, right-most) using Button `render` prop wrapping Next.js Link
  - shadcn v4 Button uses @base-ui/react `render` prop, not Radix `asChild` — consistent with 03-02 pattern

### Task 3: Create loading skeleton and not-found page

- **Commit:** 5e63c03
- **Details:**
  - `loading.tsx`: Skeleton shimmer with animate-pulse — breadcrumb bar, title bar, 3 description lines, 2 stat badges, 2 CTA button placeholders
  - `not-found.tsx`: Centered "Topic Not Found" heading with body text and "Browse All Topics" link back to `/topics`
  - Both are server components — no `'use client'`

## Deviations from Plan

### Plan vs Implementation

**1. Button `render` prop instead of `asChild` (adjustment)**
- **Plan said:** `Button variant="outline" asChild wrapping Link`
- **Implemented:** `<Button variant="outline" render={<Link href="..." />}>Study Flashcards</Button>`
- **Reason:** shadcn v4 uses @base-ui/react/button, not Radix. Base UI uses the `render` prop (not `asChild`) for polymorphic element swapping. This is consistent with the 03-02 home page implementation.
- **Files:** app/topics/[slug]/page.tsx

### Auto-fixed Issues

None — all tasks executed without bugs, missing features, or blocking issues.

## Verification Results

| Check | Result |
|-------|--------|
| `pnpm biome check .` | PASS — 53 files, 0 issues |
| `pnpm build` (no DATABASE_URL) | PASS — compiled in ~1.5s |
| File existence (6 created files) | All present |
| Next.js 16 `await params` | All 3 param-using pages pass |
| No `'use client'` in any file | Confirmed — all server components |
| Three commits with correct format | Verified |

### Route Table (from build output)

| Route | Type | Description |
|-------|------|-------------|
| `/topics/[slug]` | Dynamic (ƒ) | Topic detail with breadcrumb, stats, CTAs |
| `/topics/[slug]/flashcards` | Dynamic (ƒ) | ComingSoon page |
| `/topics/[slug]/quiz` | Dynamic (ƒ) | ComingSoon page |

## Known Stubs

The ComingSoon component and its two route pages are intentionally placeholder pages by design (per UI-SPEC and D-03). They are not accidental stubs — they fulfill the explicit requirement for "ComingSoon" placeholder routes. The actual flashcard and quiz implementations are scoped to future phases (Phase 4, Phase 5).

## Threat Surface Scan

No new threat surface introduced. This plan strictly follows the TRUST-01 trust boundary (Browser -> Next.js Server — server-rendered HTML), consistent with the plan's threat model (T-03-01 through T-03-04). All files are server components rendering DB-backed content with Drizzle ORM parameterized queries.

## Self-Check: PASSED

- [x] `components/ComingSoon.tsx` exists
- [x] `app/topics/[slug]/page.tsx` exists with `await params`
- [x] `app/topics/[slug]/loading.tsx` exists with skeleton shimmer
- [x] `app/topics/[slug]/not-found.tsx` exists with "Topic Not Found"
- [x] `app/topics/[slug]/flashcards/page.tsx` exists with `await params`
- [x] `app/topics/[slug]/quiz/page.tsx` exists with `await params`
- [x] No `'use client'` in any created file
- [x] `pnpm build` passes without DATABASE_URL
- [x] `pnpm biome check .` passes with 0 issues
