---
phase: 1
slug: persistence-foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-02
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Derived from `01-RESEARCH.md` § Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.x (Node environment) |
| **Config file** | `vitest.config.ts` (Wave 0 gap — does not exist yet) |
| **Quick run command** | `pnpm vitest run` |
| **Full suite command** | `pnpm vitest run --reporter=verbose` |
| **Estimated runtime** | ~15 seconds (with local Docker Postgres up) |

**DB dependency:** integration tests (connection, migrations, seed) require a live Postgres. Gate them behind `DATABASE_URL` presence — skip if unset — and run `pnpm vitest run --passWithNoTests` so CI without a DB stays green. Wire `pnpm vitest run` into `scripts/verify.sh` between lint and build.

---

## Sampling Rate

- **After every task commit:** Run `make verify` (biome check + build; no DB required)
- **After every plan wave:** Run `make verify` + `pnpm vitest run` (with local Docker Postgres running via `make db`)
- **Before `/gsd-verify-work`:** Full suite (lint + build + tests) must be green
- **Max feedback latency:** ~30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 1-01-01 | 01 | 0 | DATA-01 | — | N/A | infra | `pnpm vitest run --passWithNoTests` | ❌ W0 | ⬜ pending |
| 1-01-02 | 01 | 1 | DATA-01 | T-1-01 (DATABASE_URL leak) | `lib/db/client.ts` imports `server-only`; no `NEXT_PUBLIC_` DB var | unit | `pnpm vitest run tests/db/schema.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-03 | 01 | 1 | DATA-01 | — | connects only server-side | integration | `pnpm vitest run tests/db/connection.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-04 | 01 | 1 | DATA-01 | — | migrations apply to fresh DB | integration | `pnpm vitest run tests/db/migrations.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-05 | 01 | 2 | DATA-03 | T-1-02 (raw DB errors) | seed loads topic+flashcard+question rows | integration | `pnpm vitest run tests/db/seed.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-06 | 01 | 2 | DATA-03 | — | seed is idempotent (run twice → equal row counts) | integration | `pnpm vitest run tests/db/seed.test.ts` | ❌ W0 | ⬜ pending |
| 1-01-07 | 01 | 2 | DATA-01+03 | — | build passes with DB code present | build gate | `make verify` | ❌ needs lazy DB guard | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `vitest.config.ts` — Node environment, `globals: true`, `@` path alias
- [ ] `tests/setup.ts` — `loadEnvConfig(process.cwd())` so tests see `.env.local`
- [ ] `tests/db/schema.test.ts` — assert all 6 entity tables + expected columns exist in the schema
- [ ] `tests/db/connection.test.ts` — `db` instance created; `SELECT 1` succeeds (skip if no `DATABASE_URL`)
- [ ] `tests/db/migrations.test.ts` — apply migrations to test DB; verify tables exist
- [ ] `tests/db/seed.test.ts` — run seed twice; assert row counts identical (idempotency)
- [ ] Add `"test": "vitest run"` to `package.json` scripts
- [ ] Add `pnpm test` step to `scripts/verify.sh` (between lint and build; skip gracefully if no `DATABASE_URL`)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `make db` starts a usable Postgres | DATA-01 | Depends on local Docker daemon | Run `make db`, then `make seed`, confirm no errors and rows present via `psql` or a Drizzle query |

*Most phase behaviors have automated verification; the Docker-up step is environment-dependent.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags (`vitest run`, not `vitest`)
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter (after Wave 0 files exist)

**Approval:** pending
