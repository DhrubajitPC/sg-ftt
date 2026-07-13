---
phase: quick-260713-fwe
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  # Task 1 — static content layer + Dexie foundation
  - lib/content/types.ts
  - lib/content/index.ts
  - lib/content/questions.ts
  - lib/content/topics.ts
  - lib/content/exam.ts
  - lib/content/flashcards.ts
  - lib/content/learn.ts
  - lib/content/basePath.ts
  - lib/dexie/db.ts
  - lib/dexie/repository.ts
  - lib/dexie/progress.ts
  - lib/dexie/mistakes.ts
  # Task 2 — page/action/component reworks + config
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
  - components/quiz/MistakeReview.tsx
  - components/flashcards/FlashcardSession.tsx
  - components/learn/AnswerReference.tsx
  - components/TopicGrid.tsx
  - components/TopicCard.tsx
  - next.config.ts
  - public/.nojekyll
  # Task 3 — tests/verify gate + Pages workflow + dep removal
  - scripts/verify.sh
  - vitest.config.ts
  - package.json
  - Makefile
  - biome.json
  - .github/workflows/deploy.yml
  - tests/components/FlashcardSession.test.tsx
  - tests/components/QuestionCard.test.tsx
  - tests/components/AnswerReference.test.tsx
  - tests/seed/topics.test.ts
  - tests/seed/validate.test.ts
  - tests/dexie/repository.test.ts
autonomous: true
requirements: [STATIC-01, STATIC-02, STATIC-03, STATIC-04, STATIC-05, STATIC-06, STATIC-07]

user_setup: []

must_haves:
  truths:
    - "Running `make verify` with NO DATABASE_URL set passes end to end (biome check + vitest run + next build)."
    - "`pnpm build` produces a static `out/` directory (output: export) with no server runtime, and does not error on any unsupported static-export feature."
    - "A learner can pick a topic, study flashcards, take a topic quiz or full-length quiz, see the score, and review their mistakes inline — with no server."
    - "Quiz attempts and flashcard reviews persist across page reloads in the same browser (IndexedDB via Dexie), and the progress page shows per-topic accuracy that updates live after new attempts."
    - "Question reference images load under the /sg-ftt base path (src is prefixed) so they do not 404 on GitHub Pages."
    - "No Server Action, no request-time searchParams read, no DB-backed route handler, and no dynamic [attemptId] route remains in the app."
  artifacts:
    - lib/content/index.ts
    - lib/content/types.ts
    - lib/content/basePath.ts
    - lib/dexie/db.ts
    - lib/dexie/repository.ts
    - components/quiz/MistakeReview.tsx
    - next.config.ts
    - public/.nojekyll
    - .github/workflows/deploy.yml
    - tests/dexie/repository.test.ts
  key_links:
    - "app/**/page.tsx read content from lib/content/* (bundled seed JSON) instead of lib/db/queries/* — every removed query has a content-module replacement returning the same shape."
    - "QuizSession + FlashcardSession write to lib/dexie/repository.ts (client-only, inside effects/handlers) instead of calling Server Actions."
    - "ProgressPage reads Dexie via useLiveQuery and aggregates through lib/dexie/progress.ts; MistakeReview renders correct/selected text from bundled content joined by question slug + option letter."
    - "QuestionCard/AnswerReference <img src> is prefixed with the base path from lib/content/basePath.ts so images resolve at /sg-ftt/questions/*."
    - "next.config.ts output:export + basePath/assetPrefix + images.unoptimized + trailingSlash, and public/.nojekyll, make `pnpm build` emit a Pages-servable out/."
---

<objective>
Migrate SG-FTT from a Postgres/Drizzle server-rendered Next.js app to a fully static, client-side build deployable to GitHub Pages (project site at https://dhrubajitpc.github.io/sg-ftt/). Content (topics, questions, flashcards) is bundled from `content/seed/*.json` at build time; all user state (quiz attempts, answers, flashcard reviews, progress) moves to Dexie/IndexedDB in the browser. Every static-export blocker enumerated in RESEARCH.md is removed.

Purpose: Ship the app for free on GitHub Pages with zero backend, preserving the core learning loop (pick topic → study flashcards → quiz → see weak topics → review mistakes) entirely client-side.

Output: A repo-ready codebase — `next.config.ts` set to `output: "export"` with the `/sg-ftt` base path, a bundled static content layer in `lib/content/`, a Dexie persistence layer in `lib/dexie/`, reworked pages/components with no server dependencies, Drizzle/Postgres removed, a meaningful `make verify` that passes with NO DATABASE_URL set, and a GitHub Actions Pages deploy workflow. The orchestrator (not this plan) creates the repo, pushes, and enables Pages.

Content-identity decision (RESEARCH.md open question A3 — decided here, do NOT block on user input):
- Question / flashcard / topic identity = the `slug` string already present in every seed record. This is the stable, deterministic, self-describing key used for Dexie records (`AttemptAnswer.questionSlug`, `FlashcardReview.flashcardSlug`) and as React keys where a domain key is needed.
- Answer-option identity = `letter` (the durable "A"/"B"/"C" already in the seed) for anything persisted; Dexie stores `selectedOptionLetter`. Within a single rendered question, components keep a numeric option `id` = the option's 0-based index in that question's `options` array (deterministic, per-question-scoped) so existing `QuestionCard`/`QuizSession` numeric-`id` selection logic and the existing component tests keep working without churn.
- Rationale: the seed JSON has no numeric PKs; slugs are already unique and stable (enforced by `tests/seed/validate.test.ts`). Keying Dexie by slug + letter removes the numeric-serial id-mismatch entirely and makes stored answers renderable against bundled content by a pure lookup, so mistake review needs no join table.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/quick/260713-fwe-migrate-to-fully-static-client-side-buil/260713-fwe-RESEARCH.md

# Framework docs — MUST read before writing Next.js config/pages (AGENTS.md breaking-change warning)
@node_modules/next/dist/docs/01-app/02-guides/static-exports.md
@node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/basePath.md
@node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/trailingSlash.md

# Existing content shape + types the content layer must reproduce
@content/seed/topics.json
@content/seed/questions-test1.json
@content/seed/flashcards.json
@lib/db/queries/questions.ts
@lib/db/queries/topics.ts
@lib/db/queries/attempts.ts
@lib/db/queries/progress.ts
@lib/db/queries/flashcards.ts
@lib/db/queries/learn.ts

# Consumers being reworked
@components/quiz/QuizSession.tsx
@components/quiz/QuestionCard.tsx
@components/quiz/ScoreSummary.tsx
@components/flashcards/FlashcardSession.tsx
@components/learn/AnswerReference.tsx
@lib/quiz/scoring.ts
@lib/quiz/length.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Bundled static content layer + Dexie persistence foundation</name>
  <files>lib/content/types.ts, lib/content/index.ts, lib/content/questions.ts, lib/content/topics.ts, lib/content/exam.ts, lib/content/flashcards.ts, lib/content/learn.ts, lib/content/basePath.ts, lib/dexie/db.ts, lib/dexie/repository.ts, lib/dexie/progress.ts, lib/dexie/mistakes.ts</files>
  <action>
Build the two data planes described in RESEARCH.md "Recommended Architecture": content = bundled-at-build static data; user state = Dexie client-only. This task creates the lib/ modules ONLY; Task 2 wires them into pages/components. Keep all domain logic here in lib/ (project constraint: route components stay thin).

CONTENT LAYER (lib/content/):
- `types.ts` — move the domain types the UI already imports from lib/db/queries so consumers only change import paths, not shapes. Define and export: `QuizOption` (fields: id number, letter string, text string, isCorrect boolean), `QuizQuestion` (fields: id number, slug string, stem string, imageRef string|null, options QuizOption[]), `ExamQuestion` (same shape as QuizQuestion — reuse/alias it), `TopicWithCounts` (fields: id number, slug string, name string, description string|null, flashcardCount number, questionCount number), `FlashcardSessionCard` (fields: id number, slug string, front string, back string; lastKnown boolean|null and lastReviewedAt number|null are review-derived — keep the fields for shape-compat but they are populated client-side from Dexie, default null at content level), `FlashcardNote` (fields: id number, slug string, front string, back string), `MistakeItem` (fields: questionStem string, selectedText string, correctText string). Note vs the old schema: identity is `slug`; numeric `id` is a deterministic synthetic (see below) retained only for React keys and in-question option selection.
- Content aggregation: import every `content/seed/*.json` statically (e.g. an explicit import list, or a typed manifest that imports each file) and merge their top-level `topics`/`flashcards`/`questions` arrays (each seed file already carries all three arrays — verified: topics.json has 9 topics, questions-test*.json each have 50 questions, flashcards.json has 132 flashcards). This runs at build/module-eval; it is pure data, safe in server components.
- Synthetic ids (deterministic, decided in objective A3): assign question `id` = 0-based index in the merged, slug-sorted question array; option `id` = 0-based index within that question's `options` array; topic `id` = 0-based index in the merged topic array; flashcard `id` = 0-based index in the merged flashcard array. Sort inputs by slug before indexing so ids are stable across builds. These ids are for React keys / in-question option selection ONLY — never persisted.
- `topics.ts` — export `getTopicsWithCounts(): TopicWithCounts[]` (all topics, each with flashcardCount + questionCount computed from the merged arrays; preserve the seed topic order from topics.json for display parity) and `getTopicBySlug(slug: string): TopicWithCounts | null`. Counts are plain array filters — no cross-product inflation risk exists off a DB, so just count matching flashcards/questions per topicSlug.
- `questions.ts` — export `getQuizQuestionsByTopicSlug(topicSlug: string, limit = 10): QuizQuestion[]`. Filter merged questions by topicSlug, deterministically shuffle (seeded shuffle or Fisher-Yates with Math.random is acceptable — this is client-facing quiz variety, not a build-time-stable requirement; but the function MUST be safe to call in a server component at build too, so avoid throwing), then slice to `limit`. Map each seed question+options to QuizQuestion with synthetic ids and `imageRef` passed through unchanged.
- `exam.ts` — export `getExamQuestions(): ExamQuestion[]` — shuffle all merged questions and take up to 50, same mapping as questions.ts.
- `flashcards.ts` — export `getFlashcardSession(topicSlug): FlashcardSessionCard[]` returning the topic's flashcards (content-level `lastKnown`/`lastReviewedAt` = null; the knowledge-priority ordering that used flashcardReviews now happens client-side in Task 2 after Dexie reads, so here just return cards in seed order) and `getTopicFlashcardNotes`/`FlashcardNote` accessor used by learn.
- `learn.ts` — export `getTopicQuestionReference(topicSlug): QuizQuestion[]` (all questions for the topic, deterministic slug order, all options) and `getTopicFlashcardNotes(topicSlug): FlashcardNote[]` (all flashcards for the topic, seed order). Reuse the content arrays; do not re-implement merging.
- `index.ts` — barrel re-export of the accessor functions and types (named exports only, per project convention).
- `basePath.ts` — export a `BASE_PATH` const = the app base path. Source it from `process.env.NEXT_PUBLIC_BASE_PATH ?? ""` so it is `/sg-ftt` in the GitHub Pages build (Task 3 sets that env in the workflow and Task 2 sets it in next.config env) and empty for local dev. Also export a helper `questionImageSrc(imageRef: string): string` returning `` `${BASE_PATH}/questions/${imageRef}` `` — the single place image src is built (RESEARCH.md: plain <img> does NOT get basePath auto-applied and both image components currently 404 on Pages).

DEXIE LAYER (lib/dexie/) — mirror RESEARCH.md "Schema / versioning" exactly:
- `db.ts` — `"use client"` NOT needed at module top (it is imported only from client components / effects), but the module MUST NOT be imported by any server component and MUST NOT touch IndexedDB at module top level. Define interfaces `Attempt` (id?: number, type: "quiz"|"mock", topicSlug: string|null, score: number, totalQuestions: number, completedAt: number), `AttemptAnswer` (id?: number, attemptId: number, questionSlug: string, selectedOptionLetter: string|null, isCorrect: boolean), `FlashcardReview` (id?: number, flashcardSlug: string, isKnown: boolean, reviewedAt: number). Create `export const db = new Dexie("sgftt") as ...` typed with EntityTable, and `db.version(1).stores({ attempts: "++id, type, topicSlug, completedAt", attemptAnswers: "++id, attemptId, questionSlug, isCorrect", flashcardReviews: "++id, flashcardSlug, reviewedAt" })`. Use `import Dexie, { type EntityTable } from "dexie"`.
- `repository.ts` — pure async functions over `db`: `saveQuizAttempt(input: { topicSlug: string|null; type?: "quiz"|"mock"; score: number; totalQuestions: number; answers: { questionSlug: string; selectedOptionLetter: string|null; isCorrect: boolean }[] }): Promise<{ attemptId: number }>` (insert attempt, then bulk-insert answers with the returned attemptId; use a Dexie transaction over both tables). `saveFlashcardMark(flashcardSlug: string, isKnown: boolean): Promise<void>`. These replace lib/actions/quiz.ts and lib/actions/flashcards.ts respectively — same responsibility, no `"use server"`, no `refresh()`.
- `progress.ts` — export `computeProgressStats(answers: AttemptAnswer[]): ProgressStats` — a PURE function (no Dexie access; callable in tests) porting getProgressStats logic: given all attemptAnswers, join each `questionSlug` to its topic via the bundled content (import from lib/content), aggregate per-topic total/correct/accuracy, sort weakest-first, and total questions/correct. Define/export `ProgressStats` and `TopicStat` types matching the existing progress.ts shape (topicStats: { slug, name, total, correct, accuracy }[], totalQuizzes, totalQuestions, totalCorrect). Keeping this pure (Dexie read happens in the page via useLiveQuery, aggregation here) honors the domain-boundary rule.
- `mistakes.ts` — export `computeMistakes(answers: AttemptAnswer[]): MistakeItem[]` — a PURE function: filter to `isCorrect === false`, and for each, look up the question by `questionSlug` in bundled content to get `questionStem`, the `selectedText` (option whose letter === selectedOptionLetter), and `correctText` (the isCorrect option's text). No DB join needed — everything resolves against bundled content. This powers inline mistake review (Task 2) and replaces getAttemptMistakes.

Do NOT delete lib/db/ or lib/actions/ in this task — Task 3 removes them after Task 2 stops importing them (avoids mid-task broken build). Do NOT import lib/dexie/* from any server file.
  </action>
  <verify>
    <automated>pnpm exec tsc --noEmit -p tsconfig.json 2>&1 | grep -E "lib/content|lib/dexie" || echo "no content/dexie type errors"</automated>
  </verify>
  <done>lib/content/ exposes getTopicsWithCounts, getTopicBySlug, getQuizQuestionsByTopicSlug, getExamQuestions, getFlashcardSession, getTopicQuestionReference, getTopicFlashcardNotes, BASE_PATH, questionImageSrc — all returning the UI's existing type shapes with slug-based identity and deterministic synthetic ids. lib/dexie/ exposes db (3 stores), saveQuizAttempt, saveFlashcardMark, and pure computeProgressStats/computeMistakes. No lib/dexie import path touches IndexedDB at module load, and no server-only imports exist in these files. tsc reports no type errors in lib/content or lib/dexie.</done>
</task>

<task type="auto">
  <name>Task 2: Rework pages, actions, and components for client-side static rendering + Pages config</name>
  <files>app/topics/page.tsx, app/topics/[slug]/page.tsx, app/topics/[slug]/flashcards/page.tsx, app/topics/[slug]/learn/page.tsx, app/topics/[slug]/quiz/page.tsx, app/exam/page.tsx, app/progress/page.tsx, components/quiz/QuizSession.tsx, components/quiz/QuestionCard.tsx, components/quiz/ScoreSummary.tsx, components/quiz/MistakeReview.tsx, components/flashcards/FlashcardSession.tsx, components/learn/AnswerReference.tsx, components/TopicGrid.tsx, components/TopicCard.tsx, next.config.ts, public/.nojekyll</files>
  <action>
Repoint every consumer from the DB/actions layer to lib/content + lib/dexie, remove all static-export blockers listed in the RESEARCH.md "Exact routes/files that violate static export" table, and configure Next for GitHub Pages. After this task, nothing imports lib/db/* or lib/actions/*.

REMOVE THE TWO DYNAMIC REVIEW ROUTES (inline-review approach, RESEARCH.md Pitfall 1 option b — lowest churn, no IndexedDB read latency):
- Delete files `app/topics/[slug]/quiz/[attemptId]/review/page.tsx` and `app/exam/review/[attemptId]/page.tsx` (and remove their now-empty `[attemptId]` and `review` directories). Use a shell remove via the executor's file tools.
- Delete `app/api/health/route.ts` (DB-backed route handler — unsupported under static export) and remove the now-empty `app/api/` directory.
- Create `components/quiz/MistakeReview.tsx` (`"use client"`) — a presentational component taking `mistakes: MistakeItem[]` and a `backHref`/`onBack` and rendering the same mistake list UI the deleted review pages rendered (question stem, red "Your answer", green "Correct answer", CheckCircle2 empty state when no mistakes). Port the existing JSX/styling from the deleted review pages verbatim so the visual result is unchanged.

QUIZSESSION (components/quiz/QuizSession.tsx) — the heart of the rework:
- Remove `import { saveQuizAttempt } from "@/lib/actions/quiz"` and the `useRouter().refresh()` restart mechanic. Import `saveQuizAttempt` from lib/dexie/repository, `computeMistakes` from lib/dexie/mistakes, and the MistakeReview component.
- Change the internal `Answer` type / answer capture to carry `questionSlug` (from the question) and `selectedOptionLetter` (the selected option's letter) plus `isCorrect`, matching the Dexie repository input. The in-question option `id` (synthetic index) stays for selection state only.
- On finish, call the Dexie `saveQuizAttempt` (type "mock" when topicSlug === "exam" else "quiz"; topicSlug null for exam) inside the existing transition/handler — this is a client component so IndexedDB is available. Keep the error-state UI (`saveError`).
- Replace the `reviewHref`/router-based review navigation: add a client state toggle `showReview`; when the learner clicks "Review Mistakes" render `<MistakeReview mistakes={computeMistakes(answersAsAttemptAnswers)} onBack={...}/>` inline instead of navigating to a deleted route. Compute mistakes from the in-memory answers (already client-side; no Dexie round-trip). Update ScoreSummary usage accordingly (see below).
- `restart()` no longer calls router.refresh(); to deal a fresh shuffled set, either re-slice from a full question set held in props/state or simply reset local state (the page re-renders a new shuffle on client remount — acceptable; document the choice in a comment explaining why router.refresh is gone under static export).

SCORESUMMARY (components/quiz/ScoreSummary.tsx):
- Replace the `reviewHref` Link-to-route with an `onReviewMistakes?: () => void` callback prop; render "Review Mistakes →" as a button that calls it (no navigation). Keep `attemptId`/`allCorrect`/`examMode`/`passThreshold` behavior. QuizSession passes `onReviewMistakes={() => setShowReview(true)}`.

QUESTIONCARD + ANSWERREFERENCE image fix (RESEARCH.md Pitfall 3):
- In both components change the `<img src={`/questions/${imageRef}`}>` to use `questionImageSrc(imageRef)` from lib/content/basePath.ts so the base path is prepended. Keep alt text and classes. AnswerReference currently imports `QuizOption` from `@/lib/db/queries/questions` — change that import to `@/lib/content/types` (or the content barrel). QuestionCard keeps its own local `QuestionCardOption` type (numeric id) — leave that; QuizSession maps content options to it.

FLASHCARDSESSION (components/flashcards/FlashcardSession.tsx):
- Remove `import { saveFlashcardMark } from "@/lib/actions/flashcards"`; import it from lib/dexie/repository. Change `handleMark` to call `await saveFlashcardMark(card.slug, known)` (slug, not numeric id) — the repository returns void, so treat any thrown error as the save-error state (wrap in try/catch, set saveError on catch). Change the `FlashcardSessionCard`/`LastSessionSummary` type import to `@/lib/content/types` (LastSessionSummary is now derived client-side; if the page no longer passes lastSession from a DB query, keep the prop optional and default the return-state off). The `marks` state may key by `flashcardSlug` instead of numeric id.

PAGE REWORK — swap query imports for content imports, add generateStaticParams, drop searchParams:
- `app/topics/page.tsx` — import getTopicsWithCounts from lib/content; render unchanged (server component reading bundled data at build is supported).
- `app/topics/[slug]/page.tsx` — import getTopicBySlug from lib/content; ADD `export function generateStaticParams()` returning `getTopicsWithCounts().map(t => ({ slug: t.slug }))` so every topic route prerenders. Keep notFound() for unknown slug (still valid — those just won't be generated). Same generateStaticParams addition for `app/topics/[slug]/flashcards/page.tsx`, `app/topics/[slug]/learn/page.tsx`, and `app/topics/[slug]/quiz/page.tsx`.
- `app/topics/[slug]/quiz/page.tsx` — REMOVE the `searchParams` param and the `await searchParams` / `resolveQuizLimit` read (request-time input unavailable at build — RESEARCH.md Pitfall 5). Instead pass the FULL topic question set to QuizSession and move the quick-vs-full slice client-side: QuizSession accepts an optional `defaultLimit` and reads `?length` via `useSearchParams()` (client hook, allowed under export) to decide the slice, OR the page passes all questions and QuizSession slices to 10 by default with a client control. Simplest compliant approach: page calls `getQuizQuestionsByTopicSlug(slug, topic.questionCount)` (all questions) and QuizSession slices client-side using `useSearchParams().get("length")` === "full" ? all : first 10 (reuse resolveQuizLimit from lib/quiz/length with the client value). Keep the "no questions" empty state.
- `app/exam/page.tsx` — import getExamQuestions from lib/content; render unchanged.
- `app/progress/page.tsx` — convert to `"use client"`. Read Dexie via `const answers = useLiveQuery(() => db.attemptAnswers.toArray())` (from dexie-react-hooks), then `const stats = computeProgressStats(answers ?? [])`. While `answers` is `undefined` (first render / prerender) render the existing "No quiz data yet" empty state or a skeleton — MUST tolerate undefined (RESEARCH.md Pitfall 2). Keep the accuracyColor helper and all existing markup. Move accuracyColor above the component or keep inline; it is pure UI.
- `components/TopicGrid.tsx` / `components/TopicCard.tsx` — change the `TopicWithCounts` type import from `@/lib/db/queries/topics` to `@/lib/content/types`. `key={topic.id}` still works (synthetic id). No other change.

NEXT CONFIG + PAGES ASSETS (RESEARCH.md "GitHub Pages specifics" — read the cited next docs first):
- `next.config.ts` — replace `output: "standalone"` with the static-export Pages config: `output: "export"`, `basePath: "/sg-ftt"`, `assetPrefix: "/sg-ftt"`, `images: { unoptimized: true }`, `trailingSlash: true`, keep `reactCompiler: true`, and set `env: { NEXT_PUBLIC_BASE_PATH: "/sg-ftt" }` so lib/content/basePath.ts resolves the same value at build. (Constraint note: the plan hardcodes /sg-ftt per RESEARCH.md recommendation; local `pnpm dev` will serve under /sg-ftt too — acceptable for V1. If local-root dev is wanted later it can be env-gated, but do NOT add that complexity now.)
- Create empty file `public/.nojekyll` (RESEARCH.md Pitfall 7 — without it Pages strips `_next/` and the build 404s).

Verify no consumer still imports the old layers after this task (grep gate in verify below).
  </action>
  <verify>
    <automated>test ! -e 'app/topics/[slug]/quiz/[attemptId]' && test ! -e 'app/exam/review/[attemptId]' && test ! -e app/api && test -f public/.nojekyll && test "$(grep -rEl '@/lib/(actions|db)/' app components 2>/dev/null | wc -l | tr -d ' ')" = "0" && echo 'OK: review routes gone, .nojekyll present, no app/component imports of lib/actions or lib/db'</automated>
  </verify>
  <done>Both `[attemptId]` review routes and `app/api/health` are gone; MistakeReview renders inline from QuizSession using computeMistakes. QuizSession and FlashcardSession persist via lib/dexie/repository (no Server Actions, no next/cache refresh). ProgressPage is a client component reading Dexie via useLiveQuery and tolerating the undefined first render. The quiz page no longer reads searchParams; quick-vs-full length is decided client-side. All dynamic topic routes export generateStaticParams over bundled topic slugs. Both image components prefix src via questionImageSrc. next.config.ts sets output:export + basePath/assetPrefix "/sg-ftt" + images.unoptimized + trailingSlash + NEXT_PUBLIC_BASE_PATH env; public/.nojekyll exists. No file under app/ or components/ imports @/lib/actions or @/lib/db.</done>
</task>

<task type="auto">
  <name>Task 3: Verify gate, dependency removal, test repointing, and Pages deploy workflow</name>
  <files>scripts/verify.sh, vitest.config.ts, package.json, Makefile, biome.json, .github/workflows/deploy.yml, tests/components/FlashcardSession.test.tsx, tests/components/QuestionCard.test.tsx, tests/components/AnswerReference.test.tsx, tests/seed/topics.test.ts, tests/seed/validate.test.ts, tests/dexie/repository.test.ts</files>
  <action>
Remove the now-dead DB/Drizzle layer, make `make verify` a meaningful gate that passes with NO DATABASE_URL set, add Dexie coverage, and author the GitHub Pages deploy workflow. This task runs last because it deletes the old layers Task 2 stopped importing.

INSTALL DEPS (RESEARCH.md pinned + verified versions):
- `pnpm add dexie@4.4.4 dexie-react-hooks@4.4.0` — runtime deps for the persistence layer. Both verified legitimate in RESEARCH.md Package Legitimacy Audit (source repo github.com/dexie/Dexie.js, npm registry, Approved).
- `pnpm add -D fake-indexeddb` — dev-only test shim so Dexie works under vitest/jsdom (jsdom has no IndexedDB). VERIFIED legitimate during planning: `npm view fake-indexeddb` → version 6.2.5, repository github.com/dumbmatter/fakeIndexedDB, created 2015-05-09 (mature, well-known Dexie test companion). This resolves RESEARCH.md assumption A1.

REMOVE DB DEPS + FILES (RESEARCH.md "Test / verify impact" step 4):
- `pnpm remove drizzle-orm postgres server-only drizzle-kit` (all four — the DB layer is eliminated). Confirm package.json no longer lists them.
- Delete: entire `lib/db/` directory, entire `lib/actions/` directory, `scripts/seed.ts`, `drizzle.config.ts`, `compose.yml`, and the `drizzle/` migrations directory.
- `Makefile` — remove the `db`, `db:stop`, `db:reset`, `migrate`, `seed` targets (they reference docker compose / drizzle-kit / seed.ts which are gone). Keep `dev`, `build`, `lint`, `verify`.
- `biome.json` — remove the `"!drizzle"` entry from files.includes (the directory no longer exists; a stale ignore is dead config). Leave `"!public/questions"` and the rest.

VITEST CONFIG (RESEARCH.md step 2):
- `vitest.config.ts` — remove the `"server-only"` alias (the package is uninstalled and no remaining test imports it). Delete `tests/__mocks__/server-only.ts`. Add a Dexie test setup: register `fake-indexeddb/auto` so IndexedDB exists in the test environment — either add `"fake-indexeddb/auto"` to `setupFiles` (simplest; makes IndexedDB global for all tests) or import it at the top of the Dexie spec. Prefer adding it to setupFiles so any component test that indirectly touches Dexie works. Keep the existing `@` alias and jsdom-per-file pragma approach.
- `tests/setup.ts` — the `@next/env` loadEnvConfig call can stay (harmless) or be removed; leaving it is fine. Do not depend on DATABASE_URL anywhere.

DELETE DB-GATED / OBSOLETE TESTS (RESEARCH.md step 1):
- Delete `tests/db/` (connection, migrations, schema, seed) and `tests/queries/` (flashcards, learn, questions) — they test Drizzle/Postgres which is removed. NOTE per constraint: this also removes the two pre-existing failing DB tests (flashcards date mismatch, seed timeout); confirm they are gone by their absence.
- KEEP and REPOINT `tests/seed/topics.test.ts` and `tests/seed/validate.test.ts` — they validate seed JSON shape (still valuable) and already read `content/seed/*.json` directly with no DB. They should pass unchanged; only touch them if an import breaks. (They currently glob content/seed directly — likely no change needed. Verify they still pass.)
- KEEP `tests/quiz/length.test.ts` (pure resolveQuizLimit — unchanged) and `tests/topics/*` (todo stubs — unchanged).

REPOINT COMPONENT TESTS to the new layers:
- `tests/components/FlashcardSession.test.tsx` — currently `vi.mock("@/lib/actions/flashcards", ...)`. Change the mock target to `@/lib/dexie/repository` exporting `saveFlashcardMark: vi.fn().mockResolvedValue(undefined)` (the Dexie repo returns void, not `{success:true}`). Update the type import for FlashcardSessionCard/LastSessionSummary from `@/lib/db/queries/flashcards` to `@/lib/content/types`. Update mock card fixtures to include `slug` (identity is slug now) and adjust any assertion that checked a call with a numeric id to expect the card's slug. Keep the render/interaction assertions.
- `tests/components/QuestionCard.test.tsx` — QuestionCard keeps its local numeric-id `QuestionCardOption` type; this test needs no import change (it imports the type from the component). Verify it still passes; if the component's option type is unchanged (it is), leave the test as-is.
- `tests/components/AnswerReference.test.tsx` — change `import type { QuizOption } from "@/lib/db/queries/questions"` to `@/lib/content/types`. AnswerReference now calls questionImageSrc; the test passes no imageRef (so no img) — no other change. Verify it still passes.

ADD DEXIE REPOSITORY TEST (RESEARCH.md step 3 — keep the gate meaningful for the new persistence layer):
- Create `tests/dexie/repository.test.ts` with `// @vitest-environment jsdom` (or node with fake-indexeddb/auto — jsdom is fine). Import `fake-indexeddb/auto` if not global via setup. Test: (1) `saveQuizAttempt` inserts one attempt row + N answer rows linked by attemptId and returns the attemptId; (2) `saveFlashcardMark` inserts a flashcardReviews row with the given slug + isKnown; (3) `computeProgressStats` over a fixture answer set returns correct per-topic totals/accuracy sorted weakest-first (pure — no Dexie needed, import from lib/dexie/progress); (4) `computeMistakes` over a fixture with one wrong answer resolves questionStem/selectedText/correctText from bundled content. Reset the Dexie db between tests (e.g. `await db.delete(); await db.open()` in afterEach, or clear the three tables in beforeEach). Keep tests fast (<1s).

UPDATE VERIFY SCRIPT (RESEARCH.md step 2 + step 5; constraint: gate must remain meaningful and pass with NO DATABASE_URL):
- `scripts/verify.sh` — drop the `DATABASE_URL` conditional entirely. Steps become: (1) `pnpm biome check .`, (2) `pnpm vitest run` (unconditional — all remaining tests run with no DB), (3) `pnpm build` (now a static export that fails loudly on any remaining unsupported feature — the strongest migration guard). Keep `set -euo pipefail` and the echo section headers.

GITHUB PAGES DEPLOY WORKFLOW (RESEARCH.md "Deploy workflow" — official configure-pages → upload-pages-artifact → deploy-pages chain, building with pnpm):
- Create `.github/workflows/deploy.yml` per the RESEARCH.md YAML: name "Deploy to GitHub Pages"; triggers `push` to `main` + `workflow_dispatch`; permissions contents:read, pages:write, id-token:write; concurrency group "pages" cancel-in-progress:false. Job `build` on ubuntu-latest: actions/checkout@v4 → pnpm/action-setup@v4 (version 10) → actions/setup-node@v4 (node-version 22, cache pnpm) → actions/configure-pages@v5 → `pnpm install --frozen-lockfile` → `pnpm build` → actions/upload-pages-artifact@v3 with path ./out. Job `deploy` needs build, ubuntu-latest, environment github-pages with url from the deploy step, using actions/deploy-pages@v4. Do NOT set `static_site_generator: next` (basePath is hardcoded in next.config.ts — RESEARCH.md notes it would be redundant). This is the plan's deploy artifact; the orchestrator enables Pages (Settings → Pages → Source: GitHub Actions) after push.

FINAL GATE: run `make verify` locally with NO DATABASE_URL in the environment. It MUST pass all three steps. The static `out/` directory MUST be produced by the build step.
  </action>
  <verify>
    <automated>unset DATABASE_URL; make verify && test -d out && echo "OK: make verify green (no DATABASE_URL) and out/ produced"</automated>
  </verify>
  <done>dexie@4.4.4 + dexie-react-hooks@4.4.0 (runtime) and fake-indexeddb (dev) installed; drizzle-orm, postgres, server-only, drizzle-kit removed from package.json. lib/db/, lib/actions/, scripts/seed.ts, drizzle.config.ts, compose.yml, drizzle/ deleted; Makefile db/migrate/seed targets removed; biome.json "!drizzle" ignore removed. vitest.config.ts drops the server-only alias and wires fake-indexeddb; tests/db and tests/queries deleted; component tests repointed to lib/dexie + lib/content; tests/seed/* still pass; tests/dexie/repository.test.ts covers saveQuizAttempt/saveFlashcardMark/computeProgressStats/computeMistakes. scripts/verify.sh runs biome + unconditional vitest + build. .github/workflows/deploy.yml implements the official Pages chain building with pnpm. `make verify` passes with NO DATABASE_URL set and emits a static out/ directory. The two pre-existing DB-test failures are gone (their files are deleted).</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| build → static bundle | Seed JSON is compiled into the client bundle at build; it becomes fully public (already public content, no secrets). |
| browser → IndexedDB | All user state lives in the visitor's own browser; no network, no server, no cross-user data. |
| GitHub Actions → Pages | CI builds the static site and publishes it; supply-chain trust is in the npm deps and the pinned GitHub Actions. |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-fwe-01 | Information Disclosure | Bundled seed content + answer keys shipped to client | low | accept | Content (questions, correct answers, flashcards) is a public study aid with no confidentiality requirement (PROJECT.md: no auth, single shared access). Shipping isCorrect client-side was already the accepted V1 posture (prior T-05-02). |
| T-fwe-02 | Tampering | IndexedDB user state is client-writable | low | accept | Data is the visitor's own local progress with no integrity/authority downstream (no server trusts it, no other user reads it). Tampering only affects the tamperer's own view — no cross-user or server impact. |
| T-fwe-03 | Denial of Service | Dexie touched during static prerender (window/IndexedDB absent) crashes build or hydration | medium | mitigate | All IndexedDB access is confined to client components inside useEffect / useLiveQuery / event handlers; useLiveQuery returns undefined on first render and pages render an empty/skeleton state (RESEARCH.md Pitfall 2). No db.* at module top level of any server-imported file. `pnpm build` in the verify gate fails loudly if violated. |
| T-fwe-SC | Tampering | npm installs (dexie, dexie-react-hooks, fake-indexeddb) | high | mitigate | Versions pinned and pre-verified in RESEARCH.md Package Legitimacy Audit (dexie@4.4.4, dexie-react-hooks@4.4.0 — Approved) and during planning (fake-indexeddb@6.2.5, repo github.com/dumbmatter/fakeIndexedDB, since 2015). All three legitimate; no [ASSUMED]/[SUS]/[SLOP] packages remain, so no blocking legitimacy checkpoint is required. `pnpm install --frozen-lockfile` in CI prevents drift. |
| T-fwe-04 | Elevation of Privilege | GitHub Actions Pages deploy permissions | low | accept | Workflow uses least-privilege scoped tokens (contents:read, pages:write, id-token:write) exactly as the official Pages chain requires; no broader repo write. Actions pinned to major versions per RESEARCH.md. |
</threat_model>

<verification>
Overall phase checks (all run with NO DATABASE_URL set):
- `make verify` passes end to end: `pnpm biome check .`, then `pnpm vitest run` (all tests, unconditional), then `pnpm build`.
- `pnpm build` produces a static `out/` directory and errors on zero unsupported static-export features.
- `grep -rEl '@/lib/(actions|db)/' app components` returns nothing (no consumer references the removed layers).
- No `"use server"` remains in the tree; `app/api/` is gone; no `[attemptId]` route dirs remain; `app/topics/[slug]/quiz/page.tsx` no longer reads `searchParams`.
- `public/.nojekyll` exists; `next.config.ts` has `output: "export"`, `basePath: "/sg-ftt"`, `assetPrefix: "/sg-ftt"`, `images.unoptimized`, `trailingSlash: true`.
- `.github/workflows/deploy.yml` exists with the configure-pages → upload-pages-artifact → deploy-pages chain.
- `package.json` lists dexie + dexie-react-hooks (deps) and fake-indexeddb (devDeps), and no longer lists drizzle-orm, drizzle-kit, postgres, or server-only.
</verification>

<success_criteria>
- Repo-ready: code migrated to fully static client-side build, `make verify` green locally with NO DATABASE_URL, and the Pages deploy workflow authored. (Repo creation / push / Pages enablement is the orchestrator's job, not this plan's.)
- The core learning loop works entirely client-side: pick topic → study flashcards (persisted) → topic quiz or full quiz → score → inline mistake review → progress page shows live per-topic accuracy.
- Every RESEARCH.md static-export blocker is removed: both Server Actions, the health route handler, the searchParams read, both `[attemptId]` dynamic routes (replaced by inline review), and both `<img>` basePath 404s.
- Content identity is slug-based end to end (A3 decided in-plan); Dexie stores answers by questionSlug + option letter and flashcard reviews by flashcardSlug.
</success_criteria>

<output>
Create `.planning/quick/260713-fwe-migrate-to-fully-static-client-side-buil/260713-fwe-SUMMARY.md` when done.
</output>