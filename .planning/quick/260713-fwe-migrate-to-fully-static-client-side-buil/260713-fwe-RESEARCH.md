# Quick Task: Migrate SG-FTT to fully static client-side build (GitHub Pages) — Research

**Researched:** 2026-07-13
**Domain:** Next.js 16 static export (`output: "export"`), IndexedDB (Dexie), GitHub Pages project hosting
**Confidence:** HIGH (Next.js constraints verified against `node_modules/next/dist/docs/`; codebase inventory verified by grep/read; Dexie verified against npm registry)

## Summary

SG-FTT is a Next.js 16 App Router app where **content is already static** (500 questions, 132 flashcards, 9 topics as JSON in `content/seed/`, plus 500 images already copied to `public/questions/`) but **user state (attempts, answers, flashcard reviews, progress) lives in Postgres via Drizzle** and is written by two Server Actions and read by server components. To go fully static on GitHub Pages, three things must move: (1) content reads must be served from bundled static data instead of the DB, (2) user state must move to Dexie/IndexedDB with client-side reads/writes, and (3) two dynamic `[attemptId]` review routes plus the request-time `searchParams` quiz page must be reworked so nothing depends on server request data.

The good news: the app already uses plain `<img>` tags (not `next/image`), so **image optimization is a non-issue** — the only image change is prefixing `basePath` onto the `/questions/...` `src`. Server Components rendering static content ("render at build") is fully supported by static export; the blockers are narrow and enumerable.

**Primary recommendation:** Bundle the seed JSON as the single static content source (import at build time via `generateStaticParams` + build-time data module), replace both Server Actions and all user-state queries with a Dexie data layer consumed by client components (`useLiveQuery` for progress/mistakes), convert the two `[attemptId]` review routes to client-rendered pages that read the attempt from Dexie by an in-URL query param or client route param, delete `app/api/health` and the DB-gated tests, set `output: "export"` + `basePath`/`assetPrefix`/`images.unoptimized`/`trailingSlash: true`, add `.nojekyll`, and deploy via the official Pages Actions workflow.

## Recommended Architecture

```
                    BUILD TIME (next build → out/)
  content/seed/*.json ──► lib/content/*.ts (import + transform)
        │                        │
        │                 generateStaticParams (topic slugs)
        ▼                        ▼
  Server Components render each route to static HTML  ──►  out/**/*.html
  public/questions/**  ──────────────────────────────►  out/questions/**
  public/.nojekyll     ──────────────────────────────►  out/.nojekyll

                    RUNTIME (browser only, GitHub Pages)
  Client Components ──► Dexie (IndexedDB)
     • QuizSession   ──writes──► attempts + answers
     • FlashcardSession ─writes─► flashcardReviews
     • ProgressPage  ──useLiveQuery──► reads attempts/answers
     • Review pages  ──reads by attemptId──► answers for one attempt
```

Two data planes: **content = static, bundled at build**; **user state = Dexie, client-only.** No server at runtime.

## Static Export Constraints (Next.js 16, verified from `node_modules/next/dist/docs/`)

`[VERIFIED: node_modules/next/dist/docs/01-app/02-guides/static-exports.md]` — Unsupported with `output: "export"`:
- **Server Actions** — unsupported. (blocks `lib/actions/quiz.ts`, `lib/actions/flashcards.ts`, both using `"use server"` + `refresh()` from `next/cache`)
- **Route Handlers that rely on Request** — `GET`-only handlers render to a static file at build; a handler that reads request data cannot be used. (`app/api/health/route.ts` runs a live `SELECT 1` — remove it; a static health JSON is pointless client-side)
- **Dynamic Routes without `generateStaticParams()`** and **`dynamicParams: true`** — every dynamic segment must enumerate its params at build. (affects `[slug]` and both `[attemptId]` routes)
- **Cookies / Redirects / Rewrites / Headers / Proxy / ISR / Draft Mode / Intercepting Routes** — all unsupported.
- **Image Optimization with the default loader** — unsupported; requires `images: { unoptimized: true }` or a custom loader. **Not a blocker here** — no `next/image` usage exists; components use plain `<img>`.

`[VERIFIED: static-exports.md]` Server Components run **at build time** and render to static HTML — so reading bundled JSON in a server component is fully supported. `searchParams` and any request-time input in a server page is **not** available at build.

`[VERIFIED: node_modules/next/dist/docs/.../images.md]` Custom loaders require Client Components to serialize the function. Since the app uses `<img>`, skip loaders entirely and set `images.unoptimized: true` defensively.

### Exact routes/files that violate static export

| File | Violation | Fix |
|------|-----------|-----|
| `lib/actions/quiz.ts` | Server Action (`"use server"`, DB write, `refresh()`) | Replace with Dexie client write |
| `lib/actions/flashcards.ts` | Server Action | Replace with Dexie client write |
| `app/api/health/route.ts` | Route handler doing live DB query | Delete |
| `app/topics/[slug]/quiz/page.tsx` | `await searchParams` (request-time `?length=full`) in server page | Move length logic client-side; page prerenders all questions, client slices |
| `app/topics/[slug]/quiz/[attemptId]/review/page.tsx` | Dynamic `[attemptId]` with no `generateStaticParams` + server DB read of attempt | Client component; read attempt from Dexie by id; see "attemptId routing" pitfall |
| `app/exam/review/[attemptId]/page.tsx` | Same as above | Same fix |
| `app/topics/[slug]/page.tsx`, `flashcards/page.tsx`, `learn/page.tsx` | Dynamic `[slug]` + server DB reads | Add `generateStaticParams()` from bundled topic slugs; read content from bundled JSON |
| `app/topics/page.tsx`, `app/exam/page.tsx`, `app/progress/page.tsx` | Server DB reads | topics/exam → bundled JSON at build; **progress → client component reading Dexie** |

## Current Data Flow Inventory — content vs user-state

**Pure content reads (become build-time bundled static data):**
| Query | Reads | Callers |
|-------|-------|---------|
| `getTopicsWithCounts`, `getTopicBySlug` (`queries/topics.ts`) | topics + counts | topics list, topic detail, quiz, flashcards, learn |
| `getQuizQuestionsByTopicSlug` (`queries/questions.ts`) | questions+options (random) | quiz page |
| `getExamQuestions` (`queries/exam.ts`) | all questions+options | exam page |
| `getFlashcardSession` (`queries/flashcards.ts`) | flashcards for topic | flashcards page |
| `getTopicQuestionReference`, `getTopicFlashcardNotes` (`queries/learn.ts`) | questions+flashcards | learn page |

**User-state reads/writes (must move to Dexie, client-side):**
| Query/Action | Operation | Callers |
|--------------|-----------|---------|
| `saveQuizAttempt` (`actions/quiz.ts`) | WRITE attempt + answers | `QuizSession.tsx` |
| `saveFlashcardMark` (`actions/flashcards.ts`) | WRITE flashcard review | `FlashcardSession.tsx` |
| `getProgressStats` (`queries/progress.ts`) | READ answers joined to topics → per-topic accuracy | `ProgressPage` |
| `getAttemptMistakes` (`queries/attempts.ts`) | READ answers for one attempt (mistakes) | both review pages |
| `getLastSessionSummary` (`queries/flashcards.ts`) | READ last flashcard session counts | flashcards flow |

**Seed JSON as single content source — feasible, needs a light build-time transform.** `[VERIFIED: content/seed/*.json + queries/questions.ts]`
- Seed shape already matches UI needs: questions carry `slug`, `topicSlug`, `stem`, `imageRef` (e.g. `"FTT/FTT Test 1/FTT_E_P1_Q08.jpg"`), and `options[]` with `letter`, `text`, `isCorrect`. `topics.json` carries `slug`/`name`/`description`. Flashcards carry `slug`/`topicSlug`/`front`/`back`.
- The DB layer currently returns **numeric `id`s** (serial PKs) that the UI uses as React keys and that `saveQuizAttempt`/`getAttemptMistakes` reference (`questionId`, `selectedOptionId`). Seed JSON has **no numeric ids** — only slugs.
- **Transform needed:** a build-time module (`lib/content/*.ts`) that imports all seed JSONs, spreads their `questions`/`flashcards`/`topics` arrays (each file already has top-level arrays per the Phase 02-15 decision), and assigns **stable synthetic ids** (deterministic index, or reuse `slug` as the id everywhere). Recommendation: **switch the app's identity to `slug`** (strings) for questions/options/flashcards and store attempts keyed by question `slug`. This removes the id-mismatch entirely and makes Dexie records self-describing. `imageRef` and `isCorrect` are already present, so mistake-review can render correct/selected text from bundled content without a join.
- Random quiz selection (`ORDER BY RANDOM()`) moves to a client/build-time shuffle over the bundled question array; `?length=full` becomes a client-side slice decision.

## Dexie Best Practices for this shape

**Version to pin (verified):** `dexie@4.4.4`, `dexie-react-hooks@4.4.0` `[VERIFIED: npm registry]` (repo `github.com/dexie/Dexie.js` for both). Install: `pnpm add dexie@4.4.4 dexie-react-hooks@4.4.0`.

**Schema / versioning** — mirror the three user-state tables (drop content tables; content is bundled):
```ts
// lib/dexie/db.ts
import Dexie, { type EntityTable } from "dexie";

export interface Attempt {
  id?: number;            // auto-increment PK
  type: "quiz" | "mock";
  topicSlug: string | null;
  score: number;
  totalQuestions: number;
  completedAt: number;    // Date.now()
}
export interface AttemptAnswer {
  id?: number;
  attemptId: number;      // FK → Attempt.id
  questionSlug: string;   // content identity = slug
  selectedOptionLetter: string | null;
  isCorrect: boolean;
}
export interface FlashcardReview {
  id?: number;
  flashcardSlug: string;
  isKnown: boolean;
  reviewedAt: number;
}

export const db = new Dexie("sgftt") as Dexie & {
  attempts: EntityTable<Attempt, "id">;
  attemptAnswers: EntityTable<AttemptAnswer, "id">;
  flashcardReviews: EntityTable<FlashcardReview, "id">;
};

// Index the fields you query/aggregate on.
db.version(1).stores({
  attempts: "++id, type, topicSlug, completedAt",
  attemptAnswers: "++id, attemptId, questionSlug, isCorrect",
  flashcardReviews: "++id, flashcardSlug, reviewedAt",
});
```
`[CITED: dexie.org — declaring schema / versioning]` Bump `db.version(N)` and add a new `.stores({...})` (plus optional `.upgrade()`) whenever indexes/tables change; never edit an existing version's schema in place.

**Reactive reads** — use `useLiveQuery` from `dexie-react-hooks` for progress and mistake views so they update live after writes (replaces the Server Action `refresh()` re-render mechanic): `[CITED: dexie.org — dexie-react-hooks / useLiveQuery]`
```ts
"use client";
import { useLiveQuery } from "dexie-react-hooks";
const answers = useLiveQuery(() => db.attemptAnswers.toArray());
// aggregate per-topic accuracy in JS (port getProgressStats logic to lib/, keep out of the component)
```
Keep aggregation logic (the port of `getProgressStats`) in `lib/` per the project's domain-boundary rule, not inline in the page.

**SSR / prerender safety (critical):** `[VERIFIED: static-exports.md "Browser APIs"]` Client Components are **prerendered to static HTML at build**, where `window`/IndexedDB do not exist. Dexie must never be touched during render/module-eval on the server:
- Only open/query Dexie inside `useEffect` or via `useLiveQuery` (which is effect-based and returns `undefined` on first render / during prerender — render a loading/empty state for `undefined`).
- Do **not** call `db.*` at module top level in a file imported by a server component.
- Progress/review pages must be `"use client"` and tolerate the `undefined` first-pass (show "No data yet" / skeleton), matching the existing empty-state UI already present in `ProgressPage` and the review pages.

## GitHub Pages specifics

Repo is `github.com/DhrubajitPC/sg-ftt` → project site served at `https://dhrubajitpc.github.io/sg-ftt/`. Base path segment = `/sg-ftt`.

**next.config.ts** (replace `output: "standalone"`): `[VERIFIED: basePath.md, trailingSlash.md, static-exports.md; CITED: gregrickaby/nextjs-github-pages]`
```ts
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/sg-ftt",
  assetPrefix: "/sg-ftt",
  images: { unoptimized: true },
  trailingSlash: true,     // emits /route/index.html — robust deep-link resolution on Pages
  reactCompiler: true,
};
```
- **Env-driven vs hardcoded:** hardcode `/sg-ftt`. `basePath` is inlined into client bundles at build and cannot change without rebuild `[VERIFIED: basePath.md]`; a fixed repo name has no reason to be dynamic. (If you later want local dev without the prefix, gate it on `process.env.NODE_ENV`/a build env var — optional, adds complexity; not recommended for V1.)
- **`.nojekyll`:** add `public/.nojekyll` (empty file) so Pages doesn't run Jekyll and strip `_next/` underscore dirs. `[CITED: gregrickaby/nextjs-github-pages]`
- **Deep-link 404 handling:** `trailingSlash: true` makes each route emit `.../index.html`, which Pages serves directly for deep links `[VERIFIED: trailingSlash.md + static-exports.md]`. Next also emits `out/404.html`, which Pages uses as the not-found page automatically. Client-side nav via `next/link` needs no extra handling.

**Image / Link + basePath interaction:**
- `next/link` and `useRouter` **auto-apply basePath** `[VERIFIED: basePath.md]` — existing `<Link href="/topics">` and `router.push(...)` need **no change**.
- Plain `<img src="/questions/...">` does **NOT** get basePath auto-applied `[VERIFIED: basePath.md "Images" — must add basePath in front of src; CITED: search result "for images served directly from public with <img>, manually prepend basePath"]`. **Both `components/quiz/QuestionCard.tsx` (line 52) and `components/learn/AnswerReference.tsx` (line 45)** hardcode `src={\`/questions/${imageRef}\`}` and **will 404 on Pages**. Fix: prepend the base path, e.g. read `process.env.NEXT_PUBLIC_BASE_PATH` (set to `/sg-ftt`) or a shared `basePath` const → `src={\`${BASE}/questions/${imageRef}\`}`. Any other absolute-path assets in `public/` referenced by raw `<img>`/`<a>`/CSS `url()` need the same treatment (favicon in `app/` metadata is handled by Next).

**Deploy workflow** (`.github/workflows/deploy.yml`) — official Pages actions `[CITED: nextjs static export GitHub Pages guides; actions/deploy-pages@v4]`:
```yaml
name: Deploy to GitHub Pages
on:
  push: { branches: [main] }
  workflow_dispatch:
permissions: { contents: read, pages: write, id-token: write }
concurrency: { group: "pages", cancel-in-progress: false }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4         # repo uses pnpm 10.x
        with: { version: 10 }
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - uses: actions/configure-pages@v5    # can inject basePath if you omit it in config
      - run: pnpm install --frozen-lockfile
      - run: pnpm build                      # output:"export" → ./out
      - uses: actions/upload-pages-artifact@v3
        with: { path: ./out }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: "${{ steps.deployment.outputs.page_url }}" }
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```
`actions/configure-pages@v5` with `static_site_generator: next` can auto-inject `basePath`/`assetPrefix` into the build — but since we hardcode them in `next.config.ts`, that input is redundant. Prefer the explicit config for local `pnpm build` parity; you may omit `static_site_generator`. Set repo **Settings → Pages → Source: GitHub Actions** once.

## Test / verify impact (least-churn path)

Current `scripts/verify.sh`: biome check → vitest (gated on `DATABASE_URL`, else `--passWithNoTests`) → `pnpm build`. `make verify` is the single gate and must not be bypassed (project constraint).

**Recommended least-churn changes:**
1. **Delete DB-gated tests** now made meaningless: `tests/db/*` (connection, migrations, schema, seed), `tests/queries/*` (flashcards, learn, questions). These test Drizzle/Postgres which is being removed. `tests/seed/*` (topics, validate) — **keep and repoint** at the bundled-content module (they validate JSON shape, still valuable). `tests/quiz/length.test.ts` and component tests (`tests/components/*`, `tests/topics/*`) — keep; they don't need a DB.
2. **Drop the `DATABASE_URL` gate** in `verify.sh` — after removing DB tests, run `pnpm vitest run` unconditionally (tests should now pass with no DB). Also remove the `tests/__mocks__/server-only.ts` alias in `vitest.config.ts` only if no remaining test imports `server-only` (the DB client is going away).
3. **Add Dexie tests** using `fake-indexeddb` (jsdom has no IndexedDB): `pnpm add -D fake-indexeddb`, import it in the test setup for Dexie specs. This keeps the gate meaningful for the new persistence layer. `[ASSUMED — verify fake-indexeddb before install]`
4. **Remove DB deps/config:** drop `drizzle-orm`, `postgres`, `drizzle-kit`, `server-only`; delete `lib/db/`, `scripts/seed.ts`, `drizzle.config.ts`, `compose.yml`, and `Makefile` db/migrate/seed targets. Keeping Drizzle "for nothing" adds dead weight and lint surface — **remove it.** (Content authoring stays as raw JSON edits, which is already the workflow.)
5. `verify.sh` `pnpm build` step now validates the static export itself (it will fail loudly on any remaining unsupported feature) — this is the strongest guard that the migration is complete.

## Package Legitimacy Audit

| Package | Registry | Age | Source Repo | Verdict | Disposition |
|---------|----------|-----|-------------|---------|-------------|
| `dexie` @4.4.4 | npm | mature (v4 line) | github.com/dexie/Dexie.js | OK | Approved |
| `dexie-react-hooks` @4.4.0 | npm | mature | github.com/dexie/Dexie.js | OK | Approved |
| `fake-indexeddb` (dev) | npm | mature | — | ASSUMED | Verify with `npm view fake-indexeddb` before install |

Removed dependencies: `drizzle-orm`, `drizzle-kit`, `postgres`, `server-only` (DB layer eliminated).

## Common Pitfalls

1. **attemptId routing after DB removal (highest risk).** Both review routes are `[attemptId]` dynamic segments whose id was a Postgres serial. With no server and no build-time list of attempt ids, `generateStaticParams` can't enumerate them. **Fix options:** (a) make review a **single non-dynamic client route** (`/topics/[slug]/review`, `/exam/review`) that reads the *latest* attempt (or an id via `?attempt=` query string parsed client-side with `useSearchParams`), or (b) render review **inline** in `QuizSession` after submit (it already holds the answers in client state — no round-trip needed). Option (b) is lowest-churn and avoids IndexedDB read latency; the existing `reviewHref` in `QuizSession.tsx` (lines 103-106) can become an in-component state toggle. `[VERIFIED: QuizSession.tsx, both review pages]`
2. **Dexie touched during prerender → build crash or hydration error.** Guard all IndexedDB access behind `useEffect`/`useLiveQuery`; render the `undefined` state. `[VERIFIED: static-exports.md]`
3. **Plain `<img>` 404s on Pages** — basePath not auto-applied to `<img src>`. Prefix `/sg-ftt` on both image components. `[VERIFIED: basePath.md]`
4. **Question/option numeric ids vanish** — the DB serial ids the UI/attempts used don't exist in seed JSON. Switch identity to `slug` across content, attempts, and mistake-review joins. `[VERIFIED: schema.ts vs seed JSON]`
5. **`?length=full` server searchParams** — unavailable at build. Prerender the quiz page with the full question set; do the full-vs-short slice client-side. `[VERIFIED: quiz/page.tsx line 18]`
6. **`refresh()` from `next/cache` is gone** — the Server Action re-render trick doesn't apply. `useLiveQuery` provides equivalent reactivity for progress; inline state covers post-submit review.
7. **Missing `.nojekyll`** → Pages strips `_next/` and the whole build 404s silently. `[CITED: gregrickaby/nextjs-github-pages]`
8. **Data loss expectation** — IndexedDB is per-browser/per-device; no sync. Acceptable given PROJECT.md "no auth, single shared access" scope, but note progress won't follow the user across devices/browsers.

## Assumptions Log

| # | Claim | Section | Risk if wrong |
|---|-------|---------|---------------|
| A1 | `fake-indexeddb` is the right test shim for Dexie under vitest/jsdom | Test impact | Low — swap for jsdom-indexeddb or run Dexie tests in a browser env |
| A2 | `actions/configure-pages@v5` / `deploy-pages@v4` / `upload-pages-artifact@v3` are current | Deploy | Low — pin to latest at implementation; workflow shape is stable |
| A3 | Switching content identity to `slug` (vs synthetic numeric ids) is acceptable to the team | Content transform | Medium — changes React keys and Dexie FK shape; confirm before implementing |

## Sources

**Primary (HIGH):**
- `node_modules/next/dist/docs/01-app/02-guides/static-exports.md` — unsupported features, Server Components at build, Browser APIs, route handlers, image loader
- `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/{basePath,trailingSlash,images}.md`
- Codebase: `lib/actions/*`, `lib/db/queries/*`, `lib/db/schema.ts`, `app/**`, `components/quiz/*`, `components/learn/*`, `content/seed/*.json`, `scripts/verify.sh`, `vitest.config.ts`, `package.json`
- npm registry: `dexie@4.4.4`, `dexie-react-hooks@4.4.0`

**Secondary (MEDIUM):**
- [gregrickaby/nextjs-github-pages](https://github.com/gregrickaby/nextjs-github-pages) — canonical Pages workflow, `.nojekyll`, basePath/assetPrefix
- [Deploying a Static Next.js Site to GitHub Pages (2025)](https://medium.com/@onuraltuntasbusiness_99398/deploying-a-static-next-js-site-to-github-pages-the-right-way-in-2025-3337d88fb84c)
- [Next.js Deploy as Static Site using GitHub Pages (dev.to)](https://dev.to/lico/nextjs-deploy-as-static-site-using-github-pages-3bhm)
- dexie.org docs — schema versioning, `useLiveQuery`
