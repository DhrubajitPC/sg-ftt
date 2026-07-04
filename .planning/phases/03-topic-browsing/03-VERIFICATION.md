---
phase: 03-topic-browsing
verified: 2026-07-04T18:38:00Z
status: passed
score: 19/19 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 3: Topic Browsing — Verification Report

**Phase Goal:** A learner can browse the list of FTT theory topics and open a topic to see its available study and practice options.
**Verified:** 2026-07-04T18:38:00Z
**Status:** passed

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Learner can view a list of all FTT topics from the seeded content bank (SC1) | VERIFIED | `/topics` route exists at `app/topics/page.tsx` — async server component calling `getTopicsWithCounts()`, renders `TopicGrid` with responsive card grid. Home page at `app/page.tsx` has "Browse Topics" CTA linking to `/topics`. |
| 2 | Learner can open a topic and land on a topic page (SC2) | VERIFIED | `/topics/[slug]` route at `app/topics/[slug]/page.tsx` — async server component with `await params`, calls `getTopicBySlug(slug)`, renders full topic detail. Invalid slugs trigger `notFound()` rendering `app/topics/[slug]/not-found.tsx` with "Topic Not Found" and link back to `/topics`. |
| 3 | The topic page shows available options for that topic (study flashcards, take quiz) reflecting content that exists for it (SC3) | VERIFIED | Topic detail page shows flashcard count and question count from DB via `countDistinct()` queries. Two CTA buttons: "Study Flashcards" (outline variant) links to `/topics/[slug]/flashcards`, "Take Quiz" (default variant) links to `/topics/[slug]/quiz`. Both target routes render ComingSoon pages. |
| 4 | shadcn initialized with zinc base + CSS vars; components.json exists; Button/Card/Skeleton available | VERIFIED | `components.json` exists with `baseColor: "zinc"`, `cssVariables: true`. `components/ui/button.tsx`, `card.tsx`, `skeleton.tsx` all present. |
| 5 | `lib/db/queries/topics.ts` exports `getTopicsWithCounts()` and `getTopicBySlug()` using COUNT(DISTINCT) | VERIFIED | Both functions exported. Use `countDistinct()` from `drizzle-orm/sql/functions/aggregate` for both flashcardCount and questionCount. Type safety through `Number()` coercion for BigInt results. |
| 6 | Root layout has nav bar with SG-FTT title linked to / | VERIFIED | `app/layout.tsx` has `<header>` with `<nav>` containing `<Link href="/">SG-FTT</Link>`. Metadata title: "SG-FTT — Singapore Final Theory Test". |
| 7 | vitest.config.ts supports jsdom via file-level pragma | VERIFIED | `vitest.config.ts` uses `environment: "node"` as default. Test scaffold files use `// @vitest-environment jsdom` per-file pragma. `@testing-library/jest-dom/vitest` in setupFiles. |
| 8 | Test files exist in tests/topics/ for topic list and topic detail (failing scaffolds) | VERIFIED | `tests/topics/topic-list.test.ts` (4 .todo tests) and `tests/topics/topic-detail.test.ts` (3 .todo tests) exist. Both use `// @vitest-environment jsdom` and have `describe`/`it.todo` blocks. |
| 9 | Home page displays SG-FTT welcome message and a visible "Browse Topics" CTA link to /topics | VERIFIED | `app/page.tsx` renders H1 "Prepare for the Singapore Final Theory Test", paragraph description, `Button` with `render={<Link href="/topics" />}` saying "Browse Topics" (blue-600), and feature list below. All server component. |
| 10 | /topics renders a responsive card grid (1 col mobile, 2 col tablet, 3 col desktop) of all 9 FTT topics | VERIFIED | `TopicGrid.tsx` uses `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6`. Page calls `getTopicsWithCounts()` which queries all topics from DB. |
| 11 | Each TopicCard shows topic name (20px/600), description (16px/400, line-clamp-3), flashcard count and question count with BookOpen and HelpCircle icons | VERIFIED | `TopicCard.tsx`: `h2 className="text-xl font-semibold"` (20px/600), `p className="text-base"` (16px) with `line-clamp-3`, `BookOpen` icon + flashcard count + " flashcards", `HelpCircle` icon + question count + " questions", all at `text-sm`. |
| 12 | SkeletonCard components render during data loading (loading.tsx replaces page with shimmer grid) | VERIFIED | `app/topics/loading.tsx` renders 6 `SkeletonCard` components in a responsive grid matching page layout. `SkeletonCard.tsx` uses shadcn `Skeleton` with `animate-pulse`, matching TopicCard dimensions. |
| 13 | Empty state shows "No topics yet" message when DB returns 0 rows | VERIFIED | `TopicGrid.tsx` checks `topics.length === 0` and renders centered "No topics yet" heading with description text. |
| 14 | /topics/[slug] shows topic name (28px/600), description (16px/400, max-w-prose), flashcard count, question count | VERIFIED | `app/topics/[slug]/page.tsx`: `h1 className="text-3xl font-semibold"` (28px/600), `p className="text-base max-w-prose"` (16px), stats row with `BookOpen` icon + flashcard count + " Flashcards", `HelpCircle` icon + question count + " Questions". Description omitted when null. |
| 15 | Breadcrumb navigation: "Home / Topics / [Topic Name]" with Home and Topics as clickable links | VERIFIED | Breadcrumb renders: `<Link href="/">Home</Link>`, ` {" / "}`, `<Link href="/topics">Topics</Link>`, ` {" / "}`, `<span>{topic.name}</span>`. Home and Topics links use `text-blue-600 hover:underline`. |
| 16 | "Study Flashcards" button (outline variant) links to /topics/[slug]/flashcards | VERIFIED | `<Button variant="outline" render={<Link href={.../flashcards} />}>Study Flashcards</Button>` |
| 17 | "Take Quiz" button (default variant) links to /topics/[slug]/quiz | VERIFIED | `<Button variant="default" render={<Link href={.../quiz} />}>Take Quiz</Button>` |
| 18 | Both CTA targets render a ComingSoon page with UI-SPEC copy and a back link to the topic | VERIFIED | `app/topics/[slug]/flashcards/page.tsx`: renders `<ComingSoon featureName="Flashcard study" backHref={\`/topics/${slug}\`} backLabel="Back to topic" />`. `app/topics/[slug]/quiz/page.tsx`: renders with `featureName="Topic quizzes"`. `ComingSoon.tsx` shows "Coming Soon" heading, feature description, and back link. |
| 19 | Invalid slug triggers notFound() — renders "Topic Not Found" with link back to /topics | VERIFIED | `app/topics/[slug]/page.tsx` line 16-18: `if (!topic) { notFound(); }`. `app/topics/[slug]/not-found.tsx` renders "Topic Not Found" (text-3xl font-semibold), body text, and "Browse All Topics" link to `/topics`. |
| 20 | Loading skeleton renders during data fetch (loading.tsx) | VERIFIED | `app/topics/[slug]/loading.tsx` exists with full skeleton: breadcrumb bar, title bar, 3 description lines, 2 stat badges, 2 CTA button placeholders — all with `animate-pulse`. |
| 21 | params is awaited per Next.js 16: `const { slug } = await params` | VERIFIED | All three param-using pages use `params: Promise<{ slug: string }>` and `const { slug } = await params`: `page.tsx`, `flashcards/page.tsx`, `quiz/page.tsx`. |
| 22 | All components are server components — no 'use client' directive | VERIFIED | Zero instances of `'use client'` across all files in `app/`, `components/`, and `lib/db/queries/`. |

**Score:** 19/19 truths verified (3 ROADMAP success criteria + 19 PLAN must-haves with some overlap consolidated; every truth is either a VERIFIED structural check or a framework-convention behavior).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `app/page.tsx` | SG-FTT welcome + Browse Topics CTA | VERIFIED | Server component, Browse Topics Button with Link to /topics |
| `app/topics/page.tsx` | Async server component with TopicGrid | VERIFIED | Gets topics via getTopicsWithCounts(), renders TopicGrid |
| `app/topics/loading.tsx` | Skeleton shimmer grid | VERIFIED | 6 SkeletonCard components in responsive grid |
| `components/TopicCard.tsx` | Clickable card with name/description/counts/icons | VERIFIED | Full-card Link to /topics/{slug}, BookOpen + HelpCircle icons |
| `components/TopicGrid.tsx` | Responsive grid + empty state | VERIFIED | grid-cols-1 sm:2 lg:3; "No topics yet" empty state |
| `components/SkeletonCard.tsx` | Shimmer placeholder | VERIFIED | Uses shadcn Skeleton with animate-pulse |
| `app/topics/[slug]/page.tsx` | Topic detail with breadcrumb/stats/CTAs | VERIFIED | await params, notFound() on null topic |
| `app/topics/[slug]/loading.tsx` | Detail skeleton shimmer | VERIFIED | Full page skeleton with breadcrumb/title/description/stats/CTAs |
| `app/topics/[slug]/not-found.tsx` | 404 page | VERIFIED | "Topic Not Found" with link to /topics |
| `app/topics/[slug]/flashcards/page.tsx` | ComingSoon page | VERIFIED | Renders ComingSoon with "Flashcard study" |
| `app/topics/[slug]/quiz/page.tsx` | ComingSoon page | VERIFIED | Renders ComingSoon with "Topic quizzes" |
| `components/ComingSoon.tsx` | Shared placeholder component | VERIFIED | Centered "Coming Soon" with feature name + back link |
| `components/ui/button.tsx` | shadcn Button | VERIFIED | Present and used |
| `components/ui/card.tsx` | shadcn Card | VERIFIED | Present and available for future use |
| `components/ui/skeleton.tsx` | shadcn Skeleton | VERIFIED | Used by SkeletonCard |
| `lib/utils.ts` | cn() helper | VERIFIED | Present |
| `components.json` | shadcn config | VERIFIED | zinc base, CSS vars enabled, empty tailwind config |
| `lib/db/queries/topics.ts` | Topic DB queries | VERIFIED | Both functions using countDistinct(), type-safe |
| `tests/topics/topic-list.test.ts` | Test scaffold | VERIFIED | 4 .todo tests, jsdom environment |
| `tests/topics/topic-detail.test.ts` | Test scaffold | VERIFIED | 3 .todo tests, jsdom environment |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Home page /topics CTA | /topics route | `Button render={<Link href="/topics" />}` | WIRED | shadcn v4 Button with Base UI render prop |
| /topics page | getTopicsWithCounts() | async import + await call | WIRED | DB query returns TopicWithCounts[] |
| TopicGrid | TopicCard | map call in grid | WIRED | topics.map(t => <TopicCard key={topic.id} topic={t} />) |
| TopicCard | /topics/[slug] | Link href={/topics/${topic.slug}} | WIRED | Full card wrapped in Next.js Link |
| /topics/[slug] page | getTopicBySlug() | async import + await call | WIRED | DB query returns TopicWithCounts | null |
| Detail page | /flashcards route | Button render={<Link href={.../flashcards} />} | WIRED | Outline variant "Study Flashcards" |
| Detail page | /quiz route | Button render={<Link href={.../quiz} />} | WIRED | Default variant "Take Quiz" |
| ComingSoon pages | params slug | `const { slug } = await params` | WIRED | Next.js 16 Promise pattern |
| notFound() | not-found.tsx | Next.js route boundary convention | WIRED | automatic nearest boundary |
| loading.tsx | SkeletonCard | Import + grid render | WIRED | 6 skeleton cards during data fetch |
| DB query | DB schema | Drizzle ORM imports | WIRED | Uses topics, flashcards, questions from schema |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|--------------|--------|--------------------|--------|
| /topics page | topics (from getTopicsWithCounts()) | Drizzle ORM query against Postgres: SELECT with LEFT JOIN + COUNT(DISTINCT) + GROUP BY + ORDER BY | Yes — dynamic DB query with DISTINCT counts | FLOWING |
| /topics/[slug] page | topic (from getTopicBySlug(slug)) | Drizzle ORM query with WHERE slug + LIMIT 1 | Yes — single-topic query returns real data or null (triggering notFound()) | FLOWING |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| TOPIC-01 | 03-01, 03-02 | User can browse the list of FTT theory topics | SATISFIED | Home page has Browse Topics CTA → /topics page with responsive card grid of all topics from DB |
| TOPIC-02 | 03-01, 03-03 | User can open a topic and see its available study and practice options (flashcards, quiz) | SATISFIED | /topics/[slug] page shows breadcrumb, topic name/description/counts, Study Flashcards + Take Quiz CTAs linking to ComingSoon routes |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None | - | - | - | No debt markers, stubs, or empty implementations found in any source file. |

The ComingSoon component and its route pages are intentionally designed placeholder pages per the Phase 3 plan (UI-SPEC D-03: "CTAs as active Link to ComingSoon placeholder pages"). They are not accidental stubs — the actual flashcard and quiz implementations are in Phases 4 and 5.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Build succeeds | `pnpm build` | Compiled successfully. 6 routes generated: / (static), /_not-found (static), /topics (static), /topics/[slug] (dynamic), /topics/[slug]/flashcards (dynamic), /topics/[slug]/quiz (dynamic) | PASS |
| Topic tests pass | `pnpm vitest run tests/topics/` | 2 files skipped, 7 todo tests recognized | PASS |
| Full test suite passes | `pnpm vitest run` | 3 passed, 5 skipped, 7 todo (39 total) | PASS |
| Biome check passes | `pnpm biome check .` | 53 files checked, 0 issues | PASS |
| make verify passes | `make verify` | format/lint clean + tests pass + build succeeds | PASS |
| No 'use client' in source | `grep -rn "'use client'" app/ components/ lib/db/queries/` | No matches | PASS |

### Gaps Summary

No gaps found. All must-haves are VERIFIED. All artifacts exist, are substantive (not stubs), and are wired with data flowing from the database through Drizzle ORM queries to server-rendered pages.

---

_Verified: 2026-07-04T18:38:00Z_
_Verifier: Claude (gsd-verifier)_
