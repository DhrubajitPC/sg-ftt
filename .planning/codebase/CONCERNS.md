<!-- refreshed: 2026-07-02 -->
# Concerns

**Analysis Date:** 2026-07-02

Early-stage project: essentially a Create-Next-App scaffold (Next.js 16.2.10, React 19.2, Tailwind 4, Biome, pnpm) plus design docs under `docs/`. Most concerns below are *gaps to fill during implementation* rather than defects in existing code.

## Knowledge / Onboarding Risks

### Next.js version diverges from common knowledge (HIGH)
`AGENTS.md` explicitly warns: *"This is NOT the Next.js you know"* — this version (16.2.10) has breaking changes vs. what most training data and tutorials assume, and the authoritative docs live in `node_modules/next/dist/docs/`.
- **Impact:** APIs, conventions, and file structure may differ from memory; writing code from prior knowledge risks subtle breakage.
- **Mitigation:** Read the relevant guide under `node_modules/next/dist/docs/` before writing Next.js code; heed deprecation notices. Applies to both humans and coding agents.

### React Compiler is enabled (MEDIUM)
`babel-plugin-react-compiler@1.0.0` is a dependency; the compiler changes memoization/render behavior.
- **Impact:** Manual `useMemo`/`useCallback` patterns and some render assumptions may behave differently than expected.
- **Mitigation:** Verify compiler config in `next.config.ts`; validate interactive components against build output.

## Missing Infrastructure (expected gaps)

### No test framework yet (HIGH for milestone gate)
No Vitest/Jest/Playwright, no `test` script. `make verify` only runs lint + build today.
- **Impact:** No automated regression safety net for domain logic or user flows; `docs/testing.md`'s intended gate is not yet real.
- **Mitigation:** Introduce a runner + Playwright and wire `test` into `scripts/verify.sh` as flows land (see `TESTING.md`).

### No database / ORM configured (HIGH before data flows)
Postgres + Prisma/Drizzle are planned (`docs/architecture.md`) but nothing is set up — no schema, migrations, connection handling, or `.env` contract.
- **Impact:** All persistence-dependent flows (topics, flashcards, quizzes, exams, reviews) are blocked until this lands.
- **Mitigation:** Early milestone should pick the ORM, define the schema for the core entities, and establish env/secret handling.

### No `lib/` or `components/` yet (MEDIUM)
Planned domain/UI directories do not exist; only `app/` scaffold pages are present.
- **Impact:** No established home for domain logic; risk of logic leaking into route components (an explicit anti-pattern in `ARCHITECTURE.md`).
- **Mitigation:** Create `lib/` early and keep scoring/validation/queries out of `app/*/page.tsx`.

### No authentication (BY DESIGN for V1)
V1 has no login (`docs/product.md` non-goals). Noted so it is not mistaken for a defect.
- **Impact:** Single shared access; no per-user data isolation.
- **Mitigation:** None needed for V1; revisit if multi-user features are added.

## Content / Data

### No starter content dataset (MEDIUM)
V1 needs a small starter dataset of topics/flashcards/questions (`docs/product.md`), but none exists and no seed mechanism is present.
- **Impact:** No content = no demonstrable learning flows even once routes/DB exist.
- **Mitigation:** Plan a seed step; keep the content model import-friendly per architecture constraints.

## Scaffold Cleanliness

### Default scaffold artifacts partially removed (LOW)
Git status shows the default CRA/Next scaffold files (`src/app/*`) deleted and a new top-level `app/` in place; some default `public/*.svg` assets remain.
- **Impact:** Cosmetic; leftover boilerplate (default favicon, sample svgs, placeholder home page) may ship if not cleaned.
- **Mitigation:** Replace placeholder `app/page.tsx` and prune unused `public/` assets when building real UI.

## Operational

### No CI configured (MEDIUM)
`make verify` exists but there is no CI workflow invoking it on push/PR.
- **Impact:** The quality gate depends on manual discipline; regressions can merge.
- **Mitigation:** Add CI that runs `make verify` once the repo has collaborators or a remote.

### No deployment target defined (LOW)
No deployment config or documented host/env strategy yet.
- **Impact:** Deferred; not needed for early milestones.
- **Mitigation:** Decide host + env-var provisioning before first deploy (Postgres URL, etc.).

## Summary

| Concern | Severity | Type |
|---------|----------|------|
| Next.js version diverges from common knowledge | HIGH | Knowledge risk |
| No test framework yet | HIGH | Missing infra |
| No database / ORM configured | HIGH | Missing infra |
| React Compiler enabled | MEDIUM | Behavior risk |
| No `lib/`/`components/` structure | MEDIUM | Structural gap |
| No starter content dataset | MEDIUM | Data gap |
| No CI | MEDIUM | Operational |
| Default scaffold artifacts remain | LOW | Cleanliness |
| No deployment target | LOW | Operational |
| No auth (by design) | — | Noted |

---

*Concerns analysis: 2026-07-02*
