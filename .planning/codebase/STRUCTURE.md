<!-- refreshed: 2026-07-02 -->
# Structure

**Analysis Date:** 2026-07-02

## Directory Layout

```text
sg-ftt/
├── app/                    # Next.js App Router — routes, layouts, route-level server components
│   ├── layout.tsx          # Root layout: HTML shell, fonts, metadata, global styles
│   ├── page.tsx            # Home page (/) — currently scaffold/placeholder
│   ├── globals.css         # Tailwind CSS 4 entry + theme variables
│   └── favicon.ico
├── docs/                   # Product & technical reference (source of design intent)
│   ├── product.md          # V1 product scope, target user, success criteria
│   ├── architecture.md     # High-level architecture, entities, milestone order
│   └── testing.md          # Verification contract and test-category philosophy
├── public/                 # Static assets served at site root (svgs)
├── scripts/
│   └── verify.sh           # Single verification entrypoint (lint + build today)
├── Makefile                # Task shortcuts: dev, build, lint, verify
├── biome.json              # Formatter + linter config (code-style source of truth)
├── next.config.ts          # Next.js configuration
├── postcss.config.mjs      # PostCSS / Tailwind pipeline
├── tsconfig.json           # TypeScript config (strict, @/* path alias)
├── pnpm-workspace.yaml     # pnpm workspace declaration
├── package.json            # Dependencies + scripts (pnpm)
├── AGENTS.md               # Agent instructions (Next.js breaking-change warning)
└── CLAUDE.md               # @-references AGENTS.md
```

## Planned Directories (not yet created)

Per `docs/architecture.md`, the codebase is expected to grow these areas:

| Directory | Purpose |
|-----------|---------|
| `components/` | Reusable UI components shared across routes |
| `lib/` | Domain logic, data access, validators, utilities (keep separate from UI) |
| `lib/db/` (likely) | ORM models, queries, migrations, seed data |
| `tests/` | Integration tests |
| `tests/e2e/` (likely) | Playwright end-to-end tests |
| `prisma/` or `drizzle/` (likely) | ORM schema/migrations, depending on ORM choice |

## Key Locations

| Need to... | Go to... |
|------------|----------|
| Add a page/route | `app/<segment>/page.tsx` |
| Add shared layout/chrome | `app/<segment>/layout.tsx` (root: `app/layout.tsx`) |
| Add an API route handler | `app/api/<name>/route.ts` (App Router convention) |
| Add domain logic (scoring, selection) | `lib/` (create it) — keep out of components |
| Add data access | `lib/db/` (create it) |
| Add reusable UI | `components/` (create it) |
| Change global styles/theme | `app/globals.css` |
| Change lint/format rules | `biome.json` |
| Change the quality gate | `scripts/verify.sh` (invoked by `make verify`) |
| Read product/architecture intent | `docs/` |

## Naming Conventions

- **Routes:** App Router file conventions — `page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`. Dynamic segments use `[param]` (e.g. `app/topics/[id]/page.tsx`).
- **Components:** PascalCase component names; file names follow existing repo style (default export from route files).
- **Domain modules:** lowercase/kebab or camelCase file names under `lib/` (e.g. `lib/scoring.ts`, `lib/validators/quiz.ts`).
- **Path alias:** `@/*` resolves from the project root (see `tsconfig.json`) — prefer it over deep relative imports.
- **Tests:** co-located `*.test.ts(x)` for unit tests; `tests/` for integration; `tests/e2e/` for Playwright (see `TESTING.md`).

## Where New Code Should Go (guidance for planning/execution)

- A new **user-facing flow** (topic browsing, flashcards, quiz, exam) → new route segment under `app/`, with pure domain logic factored into `lib/` and data access into `lib/db/`.
- **Never** put scoring/validation/query logic directly in `app/*/page.tsx` — extract to `lib/` so it is unit-testable (see `ARCHITECTURE.md` anti-patterns).
- New verification steps → extend `scripts/verify.sh`; keep `make verify` the single entrypoint.

---

*Structure analysis: 2026-07-02*
