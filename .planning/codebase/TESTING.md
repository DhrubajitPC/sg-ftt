<!-- refreshed: 2026-07-02 -->
# Testing

**Analysis Date:** 2026-07-02

## Current State

**No test framework is installed or configured yet.** `package.json` declares no test dependencies (no Vitest/Jest/Playwright) and there is no `test` script. Verification today consists of lint + build only.

This is expected for the project's stage — `docs/testing.md` defines the intended contract to grow into, not what exists today.

## Verification Contract

The repository exposes a single, stable verification entrypoint:

```bash
make verify        # → ./scripts/verify.sh
```

`scripts/verify.sh` currently runs (`set -euo pipefail`):

1. `pnpm biome check .` — format + lint
2. `pnpm build` — production build (also serves as type check)

Any coding agent or human should run `make verify` to validate the project without guessing which checks matter. This command is the required quality gate for milestone completion and should be **extended, not bypassed**, as new layers are added.

## Planned Test Categories

Per `docs/testing.md`, verification will grow to cover, in order:

1. formatting/lint checks *(exists today)*
2. type checks *(covered today via build)*
3. unit and integration tests *(not yet)*
4. production build *(exists today)*
5. smoke end-to-end tests for critical flows *(not yet)*

### 1. Unit tests
Pure domain/utility logic: scoring, quiz result calculations, content-selection helpers, progress summaries. These belong to `lib/` code and should be co-located as `*.test.ts`.

### 2. Integration tests
Logic touching persistence or route handlers: fetching topic content, submitting quiz answers, storing attempts, generating mock-exam question sets. Expected under `tests/`.

### 3. End-to-end tests
Main browser journeys: opening a topic, studying flashcards, completing a quiz, completing a mock exam. `docs/architecture.md` names **Playwright** as the intended E2E tool; expected under `tests/e2e/`.

## Smoke Test Philosophy

A smoke test should validate one core happy-path flow and run fast enough for routine verification. Early on this can be a minimal browser test hitting the landing page or a topic page, expanding as flows land.

## Testing Constraints

- Avoid brittle tests that depend on unstable copy or styling details.
- Assert on visible product behavior and **stable test identifiers** (`data-testid`) rather than fragile selectors.
- Keep test data deterministic.
- When adding a major flow, add or extend automated verification rather than relying on manual testing.

## Recommended Next Steps (when tests are introduced)

- Add a unit/integration runner (e.g. Vitest) + Playwright for E2E.
- Wire `test` into `scripts/verify.sh` between lint and build so `make verify` stays the single gate.
- Add `test`/`test:e2e` scripts to `package.json` and corresponding `Makefile` targets.

---

*Testing analysis: 2026-07-02*
