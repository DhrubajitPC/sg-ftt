# SG-FTT Testing and Verification

## Verification contract

The repository should expose a single verification command:

```bash
make verify
```

The purpose of this command is to let a human or coding agent validate the project without guessing which checks matter.

## What `make verify` should eventually cover

As the app grows, `make verify` should become the required quality gate for milestone completion. It should eventually run:

1. formatting/lint checks
2. type checks
3. unit and integration tests
4. production build
5. smoke end-to-end tests for critical user flows

Not every layer needs to exist on day one, but the command should be the stable entrypoint.

## Test categories

The project will use three categories of automated verification.

### 1. Unit tests

Used for pure domain logic and utility logic, such as:

* scoring
* quiz result calculations
* content selection helpers
* progress summaries

### 2. Integration tests

Used for logic that touches persistence or route handlers, such as:

* fetching topic content
* submitting quiz answers
* storing attempts
* generating mock exam question sets

### 3. End-to-end tests

Used for validating the main user journeys in the browser, such as:

* opening a topic
* studying flashcards
* completing a quiz
* completing a mock exam

## Smoke test philosophy

A smoke test should validate one core happy-path user flow and run quickly enough to be part of routine verification. Early in the project, this can be a very small browser test that only checks the landing page or a topic page.

## Testing constraints

* Avoid brittle tests that depend on unstable copy or styling details.
* Prefer assertions on visible product behavior and stable test identifiers.
* Keep test data deterministic.
* When adding new major flows, add or extend verification rather than relying on manual testing alone.

