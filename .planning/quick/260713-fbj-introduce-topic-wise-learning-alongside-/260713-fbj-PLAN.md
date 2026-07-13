---
phase: quick-260713-fbj
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/db/queries/learn.ts
  - tests/queries/learn.test.ts
  - components/learn/AnswerReference.tsx
  - components/learn/StudyNotes.tsx
  - components/learn/LearnNav.tsx
  - tests/components/AnswerReference.test.tsx
  - app/topics/[slug]/learn/page.tsx
  - app/topics/[slug]/page.tsx
autonomous: true
requirements: []
user_setup: []

must_haves:
  truths:
    - "From a topic detail page, a learner can click a Study-notes CTA and land on /topics/[slug]/learn."
    - "The learn page shows the topic's flashcard content rendered as readable study notes, followed by the full question bank as a Q&A reference with the correct answer clearly marked."
    - "A topic with no flashcards still shows a useful learn page: an empty-state note for the notes section and the full Q&A reference below it."
    - "Correct answers in the Q&A reference are marked with the Go Green verdict pattern — icon + tint + text together, never color alone."
    - "A lightweight in-page nav lets the learner jump between the Notes and Questions sections and shows their counts."
  artifacts:
    - "lib/db/queries/learn.ts — unshuffled full question list (with options + isCorrect) and full flashcard list for a topic slug."
    - "app/topics/[slug]/learn/page.tsx — server component that fetches learn content and renders the study view."
    - "components/learn/AnswerReference.tsx — static, read-only Q&A item marking the correct answer with the Go Green verdict."
    - "components/learn/StudyNotes.tsx — flashcard content rendered as readable notes with an empty state."
    - "components/learn/LearnNav.tsx — in-page section nav with counts."
    - "tests/queries/learn.test.ts and tests/components/AnswerReference.test.tsx."
  key_links:
    - "Topic page CTA href -> /topics/[slug]/learn route resolves (matches existing Button + render={<Link/>} nativeButton={false} pattern)."
    - "learn/page.tsx -> lib/db/queries/learn.ts (domain logic stays out of the route component)."
    - "AnswerReference correct-answer styling echoes QuestionCard's emerald-600 / emerald-50 / Check-icon verdict."
---

<objective>
Add a read-only topic-wise study view at `/topics/[slug]/learn` that gathers all of a topic's learning content in one readable, scrolling page: flashcard content rendered as study notes first, then the topic's full question bank as a Q&A reference with the correct answer marked. Add a "Study notes" CTA on the topic detail page alongside the existing Flashcards and Quiz entry points.

Purpose: Only 5 of 9 topics have flashcards, but every topic has questions. A single "everything in one place" study surface makes topic-wise learning useful for all 9 topics without changing any persistence or progress behavior.

Output: One new domain query module, one new route, three new presentational components, two new tests, and one CTA added to the existing topic page. No schema, persistence, or progress changes.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/quick/260713-fbj-introduce-topic-wise-learning-alongside-/260713-fbj-CONTEXT.md

# Design register (read before UI work — required by project CLAUDE.md)
@DESIGN.md
@docs/product.md

# Existing patterns to reuse (read the relevant slices, do not re-fetch)
@components/quiz/QuestionCard.tsx
@lib/db/queries/questions.ts
@lib/db/queries/flashcards.ts
@lib/db/queries/topics.ts
@app/topics/[slug]/page.tsx
@app/topics/[slug]/quiz/page.tsx
@app/topics/[slug]/flashcards/page.tsx
@components/Breadcrumbs.tsx
@tests/queries/questions.test.ts
@tests/components/QuestionCard.test.tsx

# Framework: Next.js 16 diverges from training data. params is a Promise in
# page components (see existing quiz/flashcards pages). Read
# node_modules/next/dist/docs/ before anything framework-specific.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add learn-content domain queries + DB-guarded integration test</name>
  <files>lib/db/queries/learn.ts, tests/queries/learn.test.ts</files>
  <action>
Create `lib/db/queries/learn.ts` with two exported async functions that supply the read-only study view. Domain logic stays in lib/, out of the route component (ARCHITECTURE.md anti-pattern).

1. `getTopicQuestionReference(topicSlug: string)`: returns the topic's FULL question bank (no limit, NO RANDOM ordering — deterministic by question id, then option letter), each question with its options including the isCorrect flag and imageRef. This differs from the existing `getQuizQuestionsByTopicSlug`, which selects a random subset via RANDOM(). Reuse the same two-part shape but drop the random-id step and the limit: select every question for the slug ordered by questions.id, join questionOptions ordered by letter, and build the same question->options map. Reuse (import) the existing `QuizQuestion` / `QuizOption` types from `@/lib/db/queries/questions` rather than redefining them, so the presentational component contract stays identical to the quiz path. Bind the slug via Drizzle eq() — never interpolate into SQL (ASVS V5, matches the security note already in questions.ts).

2. `getTopicFlashcardNotes(topicSlug: string)`: returns the topic's full flashcard list as readable notes — id, front, back — ordered by createdAt. Define a small `FlashcardNote` type ({ id: number; front: string; back: string }) local to this module. Do NOT reuse getFlashcardSession: that function does spaced-by-knowledge review ordering and joins flashcardReviews, which is session/progress concern and out of scope for a read-only notes view. Query flashcards innerJoin topics on topics.slug, order by flashcards.createdAt. Return [] when the topic has no flashcards (questions-only topics — 4 of 9).

Both functions: annotate return types, use named exports, JSDoc the public surface (project conventions). Coerce nothing that is already the right type.

Create `tests/queries/learn.test.ts` following the DB-guarded integration pattern in tests/queries/questions.test.ts: `const hasDB = !!process.env.DATABASE_URL;` then `describe.skipIf(!hasDB)(...)`, importing the module inside beforeAll. Cover: getTopicQuestionReference returns ALL questions for a large topic (length equals the topic's question count, greater than the quiz default of 10) with exactly one isCorrect option per question and 3 options each; returns [] for a non-existent slug; returns a stable id-ordered sequence across two calls (assert equal ordering — the opposite of the quiz randomness check). For getTopicFlashcardNotes: returns non-empty front/back notes for a topic known to have flashcards, and returns [] for a questions-only topic. Use real seeded topic slugs consistent with questions.test.ts (e.g. a large topic such as "basic-driving-techniques"); pick a questions-only slug by choosing a topic with flashcardCount 0 — confirm against seeded data rather than guessing.
  </action>
  <verify>
    <automated>pnpm vitest run tests/queries/learn.test.ts</automated>
  </verify>
  <done>learn.ts exports getTopicQuestionReference and getTopicFlashcardNotes with annotated return types; the new test file runs (passing when DATABASE_URL is set, skipping cleanly when unset) and asserts full-list, deterministic ordering, one-correct-per-question, and empty-topic behavior. `pnpm biome check .` is clean.</done>
</task>

<task type="auto">
  <name>Task 2: Build learn-page presentational components + the /topics/[slug]/learn server route</name>
  <files>components/learn/AnswerReference.tsx, components/learn/StudyNotes.tsx, components/learn/LearnNav.tsx, tests/components/AnswerReference.test.tsx, app/topics/[slug]/learn/page.tsx</files>
  <action>
Read DESIGN.md and docs/product.md first (calm/focused/confident register; single quiet column; verdicts are icon + tint + text together, color never the only channel; no gamification).

Create three presentational components under `components/learn/`:

1. `AnswerReference.tsx` — a STATIC, read-only Q&A item. Do NOT reuse QuestionCard: that component is `"use client"`, interactive, and driven by selectedOptionId/onSelect. This one just displays a question and reveals its correct answer. Props: `{ stem: string; imageRef?: string | null; options: QuizOption[]; index?: number }` (import QuizOption from `@/lib/db/queries/questions`). Render the stem, the reference image if imageRef is set (reuse the exact `/questions/${imageRef}` src + rounded border img treatment from QuestionCard, with descriptive alt text), and the option rows. For each option: render the letter badge + text; the correct option (isCorrect === true) gets the Go Green verdict — emerald-600 border, emerald-50 background, emerald-700 text, and a lucide `Check` icon — matching the verdict styling in QuestionCard so the two surfaces read identically. Non-correct options render in the neutral resting style (zinc border/text), NOT dimmed and NOT red (there is no wrong "pick" here — this is a reference, not a graded attempt). Because the correct answer is always visible, this component may be a server component (no "use client" needed unless a hook is required — it is not). Ensure the correct answer is conveyed by icon + text/label as well as color (e.g. an accessible marker such as the Check icon plus visible text), so color is never the only channel.

2. `StudyNotes.tsx` — renders flashcard notes for the topic. Props: `{ notes: FlashcardNote[] }` (define/import the type from lib/db/queries/learn). Render each note's front as a small heading/label and its back as body text, as calm readable rows/cards using existing DESIGN tokens (hairline borders, generous spacing, 18px body). When `notes` is empty, render an empty state: a short, calm, non-apologetic line explaining this topic has no study notes yet and pointing the learner to the questions below (Claude's discretion on exact copy per CONTEXT.md; match the tone of the existing "No Flashcards Yet" / "No Questions Yet" empty states — factual, steady, no cartoon energy).

3. `LearnNav.tsx` — a lightweight in-page section nav. Props: `{ notesCount: number; questionsCount: number }`. Render two anchor links to `#notes` and `#questions` with their counts (e.g. "Notes · N" / "Questions · N"). Keep it unobtrusive and sticky-optional; it is a study aid, not a primary action — do not style it as a Signal Blue primary button (blue means "act here"). Links use the standard link treatment.

Create `app/topics/[slug]/learn/page.tsx` — a SERVER component (no "use client"). Follow the exact shape of the existing quiz/flashcards pages: `params: Promise<{ slug: string }>`, `await params`, fetch topic + notes + questions in parallel via Promise.all (getTopicBySlug, getTopicFlashcardNotes, getTopicQuestionReference), `notFound()` when topic is null. Render: Breadcrumbs (Home / Topics / topic.name linking back to `/topics/${slug}` / "Learn" as the current crumb, matching the quiz page's crumb trail), an h1 title (topic.name style, `text-3xl font-semibold text-zinc-950`), then LearnNav, then a `#notes` section with a heading and `<StudyNotes notes={notes} />`, then a `#questions` section with a heading and one `<AnswerReference />` per question (pass index for optional numbering). Give the section wrappers `id="notes"` and `id="questions"` so the in-page nav anchors resolve. Keep the single quiet column layout consistent with the sibling pages (`py-8`, existing container from the topics layout). Read node_modules/next/dist/docs/ before using any Next.js API you are unsure about (anchor scrolling, metadata, etc.).

Create `tests/components/AnswerReference.test.tsx` following the jsdom component pattern in tests/components/QuestionCard.test.tsx (`// @vitest-environment jsdom`, @testing-library/react render/screen). Assert: the correct option renders the emerald/Go Green verdict (border-emerald-600 + bg-emerald-50) AND a lucide check icon (svg.lucide-check present) — proving icon + tint together; non-correct options do NOT get emerald verdict and are NOT red and NOT opacity-50 (they stay neutral, since there is no wrong pick); the stem text renders; when imageRef is provided an img with the `/questions/` src renders, and when it is null no img renders. This is the new component's contract — keep the assertions on className substrings exactly as QuestionCard.test.tsx does.
  </action>
  <verify>
    <automated>pnpm vitest run tests/components/AnswerReference.test.tsx</automated>
  </verify>
  <done>The three components exist under components/learn/; app/topics/[slug]/learn/page.tsx is a server component that fetches via lib/db/queries/learn.ts and renders Notes then Questions sections with resolvable #notes/#questions anchors, breadcrumbs, and an empty-state notes section; AnswerReference marks the correct answer with emerald verdict + Check icon (icon + tint + text) and leaves other options neutral; the component test passes; `pnpm biome check .` is clean; `pnpm build` type-checks the new route.</done>
</task>

<task type="auto">
  <name>Task 3: Add the "Study notes" CTA to the topic detail page</name>
  <files>app/topics/[slug]/page.tsx</files>
  <action>
Add a new CTA link to the topic detail page's action row (the `<div className="mt-8 flex gap-4">` block) pointing to `/topics/${topic.slug}/learn`, joining the existing Flashcards, Quiz, and full-quiz CTAs. Use the same `Button` + `render={<Link href=... />}` + `nativeButton={false}` pattern already in the file (do NOT introduce asChild — this project uses the render prop per STATE.md decision Phase 03-03). Label it "Study notes" (or an equally calm label consistent with CONTEXT.md's "Study notes"-style CTA). Use `variant="outline"` so Signal Blue "act here" primacy stays with a single primary action; the learn CTA is a secondary study entry point alongside Flashcards. Optionally add a lucide icon consistent with the page's existing BookOpen/HelpCircle iconography (Claude's discretion) — keep it aria-hidden if decorative. Place the CTA in a sensible reading order among the existing buttons (e.g. after Flashcards, before Quiz, or wherever the row reads most calmly). Do not touch the counts row, description, or any other part of the page. The learn route should be reachable regardless of whether the topic has flashcards (it is useful for questions-only topics too), so gate it on nothing — always render it.
  </action>
  <verify>
    <automated>pnpm biome check . && pnpm build</automated>
  </verify>
  <done>The topic detail action row includes a Study-notes CTA linking to /topics/[slug]/learn using the Button + render={<Link/>} nativeButton={false} pattern; it always renders (no flashcard gate); `pnpm biome check .` and `pnpm build` both pass.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| client (browser) → server route | slug path param from the URL crosses into a DB query |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-fbj-01 | Tampering | slug param in lib/db/queries/learn.ts | medium | mitigate | Bind slug via Drizzle eq() only — never interpolate into SQL (ASVS V5), identical to the existing questions.ts / flashcards.ts pattern. |
| T-fbj-02 | Information Disclosure | isCorrect flag shipped to client in the Q&A reference | low | accept | The learn view intentionally reveals correct answers (it is a study reference); this matches the accepted V1 risk T-05-02 for the single-user quiz path. No new exposure. |
| T-fbj-03 | Information Disclosure | invalid/unknown slug | low | mitigate | Route calls notFound() when getTopicBySlug returns null — no leakage of internal state; queries return [] for unknown slugs. |

No npm/pip/cargo installs in this plan — no package legitimacy gate required.
</threat_model>

<verification>
- `make verify` passes (biome check → vitest run → next build) — the single quality gate; do not bypass it.
- New unit/integration tests run under the existing vitest conventions (DB-guarded integration test skips cleanly without DATABASE_URL; jsdom component test runs unconditionally).
- Manual smoke (optional, when a DB + dev server are available): visit `/topics/<a-topic-with-flashcards>/learn` and `/topics/<a-questions-only-topic>/learn`; confirm notes section (or empty state) then Q&A reference with correct answers marked in Go Green + Check icon, and that the in-page nav anchors jump to #notes / #questions.
</verification>

<success_criteria>
- `/topics/[slug]/learn` renders a single scrolling study view: notes first (or a calm empty state for questions-only topics), then the full question bank as a Q&A reference.
- Correct answers are marked with the Go Green verdict pattern (emerald tint + Check icon + text) — color is never the only channel.
- A lightweight in-page nav with counts links to the Notes and Questions sections.
- A "Study notes" CTA on the topic detail page reaches the new route for every topic.
- Domain queries live in lib/db/queries/learn.ts (out of the route component); the page is a server component.
- No persistence, schema, or progress changes.
- `make verify` passes.
</success_criteria>

<output>
Create `.planning/quick/260713-fbj-introduce-topic-wise-learning-alongside-/260713-fbj-SUMMARY.md` when done.
</output>
