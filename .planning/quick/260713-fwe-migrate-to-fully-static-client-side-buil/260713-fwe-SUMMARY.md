---
phase: quick-260713-fwe
plan: 01
subsystem: infra
tags: [nextjs, static-export, github-pages, dexie, indexeddb, drizzle-removal]

requires:
  - phase: quick-260713-0i9
    provides: resolveQuizLimit / ?length=full quick-vs-full quiz sizing
  - phase: quick-260713-fbj
    provides: topic-wise learn view (AnswerReference, learn queries)
provides:
  - Bundled static content layer (lib/content/*) replacing Postgres/Drizzle reads
  - Client-only Dexie/IndexedDB persistence layer (lib/dexie/*) replacing Server Actions
  - Inline mistake-review UI replacing two deleted [attemptId] dynamic routes
  - next.config.ts output:"export" + basePath "/sg-ftt" GitHub Pages configuration
  - .github/workflows/deploy.yml Pages deploy chain
affects: [deployment, hosting, persistence, quiz-flow, flashcard-flow, progress-page]

tech-stack:
  added: [dexie@4.4.4, dexie-react-hooks@4.4.0, fake-indexeddb@6.2.5 (dev)]
  patterns:
    - "Two data planes: content = bundled-at-build static data (lib/content/), user state = client-only Dexie/IndexedDB (lib/dexie/)"
    - "Content identity = slug string end-to-end; numeric ids are deterministic synthetic indices for React keys / in-question option selection only, never persisted"
    - "Inline mistake review (client state toggle) instead of dynamic [attemptId] routes — avoids IndexedDB read latency and static-export's generateStaticParams requirement for dynamic segments"
    - "useSearchParams() client-side slicing wrapped in Suspense, replacing server-side searchParams reads that are unavailable at build under static export"

key-files:
  created:
    - lib/content/types.ts
    - lib/content/_seed.ts
    - lib/content/index.ts
    - lib/content/topics.ts
    - lib/content/questions.ts
    - lib/content/exam.ts
    - lib/content/flashcards.ts
    - lib/content/learn.ts
    - lib/content/basePath.ts
    - lib/dexie/db.ts
    - lib/dexie/repository.ts
    - lib/dexie/progress.ts
    - lib/dexie/mistakes.ts
    - components/quiz/MistakeReview.tsx
    - tests/dexie/repository.test.ts
    - .github/workflows/deploy.yml
    - public/.nojekyll
  modified:
    - app/topics/page.tsx
    - app/topics/[slug]/page.tsx
    - app/topics/[slug]/flashcards/page.tsx
    - app/topics/[slug]/learn/page.tsx
    - app/topics/[slug]/quiz/page.tsx
    - app/exam/page.tsx
    - app/progress/page.tsx
    - components/quiz/QuizSession.tsx
    - components/quiz/QuestionCard.tsx
    - components/quiz/ScoreSummary.tsx
    - components/flashcards/FlashcardSession.tsx
    - components/learn/AnswerReference.tsx
    - components/learn/StudyNotes.tsx
    - components/TopicGrid.tsx
    - components/TopicCard.tsx
    - next.config.ts
    - scripts/verify.sh
    - vitest.config.ts
    - Makefile
    - biome.json
    - package.json

key-decisions:
  - "Content identity = slug (RESEARCH.md A3, decided in plan objective) — numeric ids are deterministic synthetic indices assigned by sorting merged content by slug, used only for React keys / in-question option selection, never persisted to Dexie"
  - "Inline mistake review (RESEARCH.md Pitfall 1, option b) — both [attemptId] dynamic routes deleted; QuizSession renders MistakeReview from in-memory answers via a client state toggle instead of navigating to a route that can't exist under static export without enumerable ids"
  - "Quiz page prerenders the FULL topic question set; QuizSession slices client-side via useSearchParams (wrapped in Suspense per Next's static-export requirement) since request-time searchParams are unavailable at build"
  - "Installed dexie/dexie-react-hooks in Task 1 (not Task 3 as originally sequenced in the plan) because the Dexie modules created in Task 1 need the package to typecheck for that task's own tsc verification gate — versions match RESEARCH.md's pre-verified Package Legitimacy Audit exactly (dexie@4.4.4, dexie-react-hooks@4.4.0)"
  - "next.config.ts hardcodes basePath/assetPrefix \"/sg-ftt\" per RESEARCH.md recommendation (inlined into the client bundle at build; a fixed repo name has no reason to be env-gated)"

requirements-completed: [STATIC-01, STATIC-02, STATIC-03, STATIC-04, STATIC-05, STATIC-06, STATIC-07]

coverage:
  - id: D1
    description: "Bundled static content layer (lib/content/*) replaces all DB-backed content reads with build-time seed JSON, preserving the UI's existing type shapes and slug-based identity"
    requirement: STATIC-01
    verification:
      - kind: unit
        ref: "tsc --noEmit -p tsconfig.json (lib/content/**)"
        status: pass
      - kind: integration
        ref: "pnpm build — all topic/flashcards/learn/quiz routes prerender via generateStaticParams over bundled topic slugs"
        status: pass
    human_judgment: false
  - id: D2
    description: "Client-only Dexie/IndexedDB persistence layer (lib/dexie/*) replaces both Server Actions and the DB-backed progress/mistake queries"
    requirement: STATIC-02
    verification:
      - kind: unit
        ref: "tests/dexie/repository.test.ts#saveQuizAttempt inserts one attempt row + N answer rows linked by attemptId"
        status: pass
      - kind: unit
        ref: "tests/dexie/repository.test.ts#saveFlashcardMark inserts a flashcardReviews row with the given slug and isKnown"
        status: pass
      - kind: unit
        ref: "tests/dexie/repository.test.ts#computeProgressStats aggregates per-topic totals/accuracy sorted weakest-first"
        status: pass
      - kind: unit
        ref: "tests/dexie/repository.test.ts#computeMistakes resolves questionStem/selectedText/correctText from bundled content"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every RESEARCH.md static-export blocker removed: both Server Actions, app/api/health, the quiz page's searchParams read, both [attemptId] dynamic routes, both <img> basePath 404s"
    requirement: STATIC-03
    verification:
      - kind: unit
        ref: "grep -rEl '@/lib/(actions|db)/' app components -> empty; test ! -e app/api; test ! -e app/topics/[slug]/quiz/[attemptId]; test ! -e app/exam/review/[attemptId]"
        status: pass
      - kind: integration
        ref: "pnpm build output HTML — img src correctly prefixed /sg-ftt/questions/... (grep verified against out/topics/*/learn/index.html)"
        status: pass
    human_judgment: false
  - id: D4
    description: "next.config.ts configured for static export + GitHub Pages base path; public/.nojekyll present; .github/workflows/deploy.yml authored with the official Pages chain"
    requirement: STATIC-04
    verification:
      - kind: integration
        ref: "pnpm build emits out/ with basePath-prefixed asset hrefs and out/.nojekyll present"
        status: pass
      - kind: other
        ref: ".github/workflows/deploy.yml content review — configure-pages -> upload-pages-artifact -> deploy-pages chain, pnpm/action-setup, least-privilege permissions"
        status: pass
    human_judgment: false
  - id: D5
    description: "make verify passes end-to-end with NO DATABASE_URL set (biome check, unconditional vitest run, pnpm build), and pnpm build produces a static out/ directory"
    requirement: STATIC-05
    verification:
      - kind: integration
        ref: "unset DATABASE_URL; make verify -> exit 0; test -d out"
        status: pass
    human_judgment: false
  - id: D6
    description: "The core learning loop (pick topic -> study flashcards -> topic/full quiz -> score -> inline mistake review -> live progress) works entirely client-side with no server"
    requirement: STATIC-06
    verification:
      - kind: unit
        ref: "tests/components/FlashcardSession.test.tsx (repointed to @/lib/dexie/repository) — 8 tests pass"
        status: pass
      - kind: unit
        ref: "tests/components/QuestionCard.test.tsx, tests/components/AnswerReference.test.tsx — unchanged, pass"
        status: pass
    human_judgment: true
    rationale: "Full end-to-end click-through of the quiz -> mistake review -> progress flow in a real browser (verifying useLiveQuery reactivity and the inline MistakeReview toggle visually) was not executed as part of this quick task — component-level tests and the static build/export both pass, but a human should confirm the live browser flow before shipping to GitHub Pages."
  - id: D7
    description: "Two pre-existing failing DB-gated tests are gone because their files (tests/db/*, tests/queries/*) were deleted along with the Drizzle/Postgres layer"
    requirement: STATIC-07
    verification:
      - kind: unit
        ref: "find tests/db tests/queries -> no such directory; pnpm vitest run — 7 files passed, 2 skipped (pre-existing it.todo stubs), 42 tests passed"
        status: pass
    human_judgment: false

duration: 55min
completed: 2026-07-13
status: complete
---

# Quick Task 260713-fwe: Migrate to fully static client-side build Summary

**Migrated SG-FTT from a Postgres/Drizzle server-rendered Next.js app to a fully static, client-side build (output:"export", basePath "/sg-ftt") deployable to GitHub Pages, replacing all DB reads with a bundled seed-JSON content layer and all user-state writes with a Dexie/IndexedDB persistence layer.**

## Performance

- **Duration:** ~55 min
- **Started:** 2026-07-13T03:XX (per PLAN.md)
- **Completed:** 2026-07-13T04:29:25Z
- **Tasks:** 3/3 completed
- **Files modified:** 58 (15 created, 5 deleted directories worth of files, remainder modified)

## Accomplishments

- Built `lib/content/*` — a bundled-at-build static content layer that imports every `content/seed/*.json` file, merges topics/questions/flashcards into flat arrays, and exposes the exact same accessor signatures the UI previously called on `lib/db/queries/*` (`getTopicsWithCounts`, `getTopicBySlug`, `getQuizQuestionsByTopicSlug`, `getExamQuestions`, `getFlashcardSession`, `getTopicQuestionReference`, `getTopicFlashcardNotes`), with slug-based content identity and deterministic synthetic ids for React keys only.
- Built `lib/dexie/*` — a client-only IndexedDB persistence layer (`db.ts` schema, `repository.ts` with `saveQuizAttempt`/`saveFlashcardMark`, and pure `computeProgressStats`/`computeMistakes` aggregation) replacing both Server Actions and the DB-backed progress/mistake queries.
- Deleted both `[attemptId]` dynamic review routes and `app/api/health` (DB-backed route handler); replaced them with an inline `MistakeReview` component rendered by `QuizSession` from in-memory answers via a client state toggle — no IndexedDB round-trip needed for review.
- Reworked every page/component consumer to import from `lib/content`/`lib/dexie` instead of `lib/db`/`lib/actions`; added `generateStaticParams` to every dynamic topic route; moved the quiz page's `?length` decision client-side (wrapped in `Suspense` per Next's static-export requirement for `useSearchParams`); converted the progress page to a client component using `useLiveQuery`.
- Configured `next.config.ts` for `output: "export"` with the `/sg-ftt` base path, `images.unoptimized`, `trailingSlash`, and `NEXT_PUBLIC_BASE_PATH`; added `public/.nojekyll`; prefixed both question-image `<img>` components via a new `questionImageSrc` helper.
- Removed the entire Drizzle/Postgres layer (`lib/db/`, `lib/actions/`, `scripts/seed.ts`, `drizzle.config.ts`, `compose.yml`, `drizzle/` migrations) and its dependencies (`drizzle-orm`, `postgres`, `server-only`, `drizzle-kit`); deleted the now-meaningless `tests/db/*` and `tests/queries/*` suites (including the two pre-existing failing DB tests); repointed the remaining component tests; added `tests/dexie/repository.test.ts`.
- Made `make verify` unconditional (dropped the `DATABASE_URL` gate) and authored `.github/workflows/deploy.yml` implementing the official GitHub Pages deploy chain.
- Verified `make verify` passes end-to-end with NO `DATABASE_URL` set and `pnpm build` emits a static `out/` directory with every route prerendered and images correctly prefixed with `/sg-ftt`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Bundled static content layer + Dexie persistence foundation** - `b1701d5` (feat)
2. **Task 2: Rework pages, actions, and components for client-side static rendering + Pages config** - `0067f99` (feat)
3. **Task 3: Verify gate, dependency removal, test repointing, and Pages deploy workflow** - `92cd1f6` (feat)

_Note: dexie/dexie-react-hooks were installed as part of Task 1's commit (see Deviations) rather than Task 3's, since Task 1's own verification gate required them to typecheck._

## Files Created/Modified

- `lib/content/_seed.ts` - merges all content/seed/*.json into flat topics/questions/flashcards arrays with deterministic slug-sorted synthetic ids
- `lib/content/types.ts` - domain types (QuizOption, QuizQuestion, TopicWithCounts, FlashcardSessionCard, FlashcardNote, MistakeItem) mirroring the old DB-backed shapes
- `lib/content/{topics,questions,exam,flashcards,learn}.ts` - per-domain accessor functions replacing lib/db/queries/*
- `lib/content/basePath.ts` - `BASE_PATH` + `questionImageSrc()` for GitHub Pages image src prefixing
- `lib/content/index.ts` - barrel re-export of all content accessors and types
- `lib/dexie/db.ts` - Dexie schema (attempts, attemptAnswers, flashcardReviews tables)
- `lib/dexie/repository.ts` - `saveQuizAttempt`/`saveFlashcardMark` client-only writes
- `lib/dexie/progress.ts` - pure `computeProgressStats` aggregation
- `lib/dexie/mistakes.ts` - pure `computeMistakes` resolution against bundled content
- `components/quiz/MistakeReview.tsx` - inline mistake-review UI, ported verbatim from the deleted review pages
- `components/quiz/QuizSession.tsx` - reworked to persist via Dexie, slice quiz length client-side, and toggle inline review
- `components/quiz/ScoreSummary.tsx` - `reviewHref` Link replaced with `onReviewMistakes` callback
- `components/quiz/QuestionCard.tsx`, `components/learn/AnswerReference.tsx` - `<img>` src now uses `questionImageSrc()`
- `components/flashcards/FlashcardSession.tsx` - persists via `lib/dexie/repository`, keyed by flashcard slug
- `app/topics/**/page.tsx`, `app/exam/page.tsx`, `app/progress/page.tsx` - repointed to `lib/content`/`lib/dexie`, `generateStaticParams` added, progress page is now a client component
- `next.config.ts` - `output: "export"`, `basePath`/`assetPrefix: "/sg-ftt"`, `images.unoptimized`, `trailingSlash`, `NEXT_PUBLIC_BASE_PATH` env
- `public/.nojekyll` - prevents GitHub Pages from stripping `_next/`
- `.github/workflows/deploy.yml` - official Pages deploy chain (configure-pages -> upload-pages-artifact -> deploy-pages)
- `scripts/verify.sh` - unconditional vitest run, no DATABASE_URL gate
- `vitest.config.ts` - drops server-only alias, adds fake-indexeddb/auto setup
- `tests/dexie/repository.test.ts` - new Dexie/pure-function coverage
- `tests/components/{FlashcardSession,AnswerReference}.test.tsx` - repointed to new layers

## Decisions Made

- Content identity = slug string end-to-end (RESEARCH.md open question A3, decided in the plan's objective); numeric ids are deterministic synthetic indices assigned by slug-sorting the merged content arrays, used only for React keys and in-question option selection — never persisted to Dexie.
- Inline mistake review (RESEARCH.md Pitfall 1, option b) instead of any dynamic-route review page — QuizSession already holds the answers in client state, so review needs no IndexedDB round-trip and avoids the impossible-to-enumerate `[attemptId]` static params problem.
- Quiz page prerenders the full topic question set at build; QuizSession reads `?length` via `useSearchParams` (wrapped in `Suspense`) and slices client-side, since request-time searchParams are unavailable under static export.
- `next.config.ts` hardcodes `/sg-ftt` rather than env-gating it — the value is inlined into the client bundle at build time regardless, and the repo name has no reason to vary.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Installed dexie/dexie-react-hooks in Task 1 instead of Task 3**
- **Found during:** Task 1 (Bundled static content layer + Dexie persistence foundation)
- **Issue:** The plan's task sequencing places the `pnpm add dexie dexie-react-hooks` install in Task 3, but Task 1's own automated verification gate (`tsc --noEmit` over `lib/content` and `lib/dexie`) cannot pass while `lib/dexie/db.ts` imports the uninstalled `dexie` package — `Cannot find module 'dexie'`.
- **Fix:** Ran `pnpm add dexie@4.4.4 dexie-react-hooks@4.4.0` during Task 1, using the exact versions RESEARCH.md's Package Legitimacy Audit had already pre-verified as legitimate (source repo github.com/dexie/Dexie.js, npm registry, Approved). Task 3 still installed `fake-indexeddb@6.2.5` on schedule.
- **Files modified:** package.json, pnpm-lock.yaml
- **Verification:** `pnpm exec tsc --noEmit -p tsconfig.json` reports no errors in lib/content or lib/dexie after install; Task 3's later `pnpm remove drizzle-orm postgres server-only drizzle-kit` and dependency audit confirmed dexie/dexie-react-hooks remained at the pinned versions with no substitution.
- **Committed in:** b1701d5 (Task 1 commit)

**2. [Rule 3 - Blocking] Fixed StudyNotes.tsx import not listed in Task 2's files but broken by the migration**
- **Found during:** Task 2 (Rework pages/components for static export)
- **Issue:** `components/learn/StudyNotes.tsx` (a consumer of the learn view, not in Task 2's explicit `<files>` list) imported `FlashcardNote` from `@/lib/db/queries/learn`, which would break the Task 2 verify gate's `grep -rEl '@/lib/(actions|db)/' app components` check and eventually the build once `lib/db` is deleted in Task 3.
- **Fix:** Changed the import to `@/lib/content/types`.
- **Files modified:** components/learn/StudyNotes.tsx
- **Verification:** `grep -rEl '@/lib/(actions|db)/' app components` returns nothing; `pnpm build` succeeds with StudyNotes rendering learn-page notes correctly.
- **Committed in:** 0067f99 (Task 2 commit)

**3. [Rule 3 - Blocking] Added Suspense boundaries around QuizSession for useSearchParams under static export**
- **Found during:** Task 2, while implementing the client-side quiz-length slicing the plan specified
- **Issue:** The plan directs QuizSession to read `?length` via `useSearchParams()` client-side. Per `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md`: "During production builds, a static page that calls `useSearchParams` from a Client Component must be wrapped in a `Suspense` boundary, otherwise the build fails with the Missing Suspense boundary with useSearchParams error." This was not called out explicitly in the plan's QuizSession instructions.
- **Fix:** Wrapped `<QuizSession>` in `<Suspense fallback={null}>` in both `app/topics/[slug]/quiz/page.tsx` and `app/exam/page.tsx` (the exam page also renders QuizSession, which now unconditionally calls `useSearchParams`).
- **Files modified:** app/topics/[slug]/quiz/page.tsx, app/exam/page.tsx
- **Verification:** `pnpm build` succeeds and prerenders both routes with no "Missing Suspense boundary" error.
- **Committed in:** 0067f99 (Task 2 commit)

---

**Total deviations:** 3 auto-fixed (2 blocking-import fixes, 1 blocking-dependency-timing fix)
**Impact on plan:** All three were necessary for the build/verify gate to pass as specified by the plan itself; no scope creep beyond what the plan's own success criteria required.

## Known Stubs

None. Every accessor function returns real data derived from the bundled seed content or live Dexie reads; no hardcoded empty/placeholder values were introduced.

## Threat Flags

None beyond what the plan's `<threat_model>` already covers (T-fwe-01 through T-fwe-04, T-fwe-SC) — no new network endpoints, auth paths, or trust-boundary-crossing file access was introduced beyond the bundled-content-at-build and client-only-Dexie planes the plan explicitly designed for.

## Issues Encountered

None beyond the three auto-fixed deviations above — all were resolved inline during their respective tasks without blocking progress.

## User Setup Required

None - no external service configuration required. The plan's constraint explicitly reserves GitHub repo creation, push, and Pages enablement for the orchestrator, not this execution.

## Next Phase Readiness

- Codebase is repo-ready for GitHub Pages: `make verify` passes green with NO `DATABASE_URL` set, and `pnpm build` produces a static `out/` directory with every route prerendered.
- The orchestrator's remaining steps: create the GitHub repo, push, and enable Pages (Settings -> Pages -> Source: GitHub Actions) so `.github/workflows/deploy.yml` can run.
- Recommended before public ship: a human click-through of the live quiz -> mistake-review -> progress flow in a real browser (see coverage item D6) to visually confirm `useLiveQuery` reactivity and the inline `MistakeReview` toggle, since this was verified at the component-test and static-build level but not via full browser interaction during this quick task.

---
*Phase: quick-260713-fwe*
*Completed: 2026-07-13*

## Self-Check: PASSED

- All 31 referenced files verified present on disk (lib/content/*, lib/dexie/*, reworked components/pages, next.config.ts, public/.nojekyll, .github/workflows/deploy.yml, scripts/verify.sh, vitest.config.ts, new/repointed tests).
- All 11 files/directories the plan required deleted are confirmed absent (both [attemptId] review routes, app/api/health, lib/db, lib/actions, scripts/seed.ts, drizzle.config.ts, compose.yml, drizzle/, tests/db, tests/queries, tests/__mocks__).
- All 3 referenced task commit hashes (b1701d5, 0067f99, 92cd1f6) confirmed present in `git log --oneline --all`.
- Final gate re-run immediately before writing this summary: `unset DATABASE_URL; make verify` exits 0 and produces `out/`.
