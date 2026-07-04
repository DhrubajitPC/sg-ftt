# TheorySprint Architecture Notes

## High-level architecture

SG-FTT is a single Next.js application using the App Router. The first version will keep frontend UI, server-side routes, and database access in one repository.

## Initial stack

* Next.js
* TypeScript
* Tailwind CSS
* Postgres
* Prisma or Drizzle for persistence
* Playwright for end-to-end verification
* Biome for formatting/linting

## Main domain entities

The initial product will likely need the following entities:

* Topic
* Flashcard
* Question
* ExamAttempt
* ExamAttemptAnswer
* FlashcardReview

The exact schema can change during implementation, but the product model should remain centered around learning content, attempts, and review history.

## Planned application areas

The app will likely be organized into the following areas:

* `app/` for routes and route-level server components
* `components/` for reusable UI
* `lib/` for domain logic, data access, validators, and utility functions
* `docs/` for product and technical reference
* `scripts/` for repeatable local development and verification commands
* `tests/` for integration and end-to-end coverage

## Design constraints

* Prefer a simple monolithic application structure for V1.
* Keep verification deterministic and scriptable.
* Avoid introducing services or infrastructure that are not needed for the first milestone.
* Keep the content model import-friendly even if import tooling is not built yet.
* Prefer explicit domain boundaries in code rather than mixing UI logic and persistence logic in the same files.

## Expected milestone order

The implementation will likely proceed in this order:

1. Harness bootstrap and verification contract
2. Topic and flashcard learning flow
3. Topic quiz flow
4. Mock exam flow
5. Progress tracking and review

## Verification philosophy

The repository should expose one main verification entrypoint that a human or coding agent can run without guesswork. That entrypoint should eventually cover:

* static checks
* build
* automated tests
* smoke verification for a core learning flow

