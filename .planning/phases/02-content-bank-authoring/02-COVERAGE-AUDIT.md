# Phase 2: Multi-Source Coverage Audit

## GOAL (ROADMAP Phase 2 goal)

> "The real FTT content bank — topics, flashcards, and multiple-choice questions — is authored from the source PDF and 500 past-question images and loaded into the database via `make seed`, with every item organized under exactly one topic."

| Component | Plan(s) | Status |
|-----------|---------|--------|
| Topic taxonomy from PDF | 02-02 | COVERED |
| 500 questions from 10 test sets | 02-03..02-12 (10 plans x 50 each) | COVERED |
| Comprehensive flashcards per topic | 02-13, 02-14 | COVERED |
| Seed pipeline (make seed) | 02-01 (modified glob+transaction), 02-15 (final run) | COVERED |
| Items organized by topic | 02-02 (manifest) + 02-03..02-14 (topicSlug assignment) + 02-01 (topics.test.ts validation) | COVERED |

## REQ (REQUIREMENTS.md)

| Req ID | Description | Plan(s) | Status |
|--------|-------------|---------|--------|
| DATA-02 | FTT content authored from source PDF and 500 images into structured seed dataset | 02-02 (topics) + 02-03..02-12 (questions) + 02-13, 02-14 (flashcards) + 02-15 (QA) | COVERED |
| DATA-04 | Content organized by topic (every item belongs to a topic) | 02-02 (topics.json manifest) + 02-03..02-14 (topicSlug assignment) + 02-01 (topics.test.ts validation) + 02-15 (final QA) | COVERED |

## RESEARCH (RESEARCH.md features/constraints)

| Feature/Constraint | Plan(s) | Status |
|--------------------|---------|--------|
| Split seed files (topics.json, questions-test*.json, flashcards*.json) | 02-01 (glob) + 02-02 (topics.json) + 02-03..02-12 (questions-test*.json) + 02-13, 02-14 (flashcards*.json) | COVERED |
| Glob + merge in seed.ts | 02-01 Task 1 | COVERED |
| Transaction wrapping (fix WR-03) | 02-01 Task 1 | COVERED |
| RETURNING clause (fix WR-03 round-trips) | 02-01 Task 1 | COVERED |
| Extend seed.test.ts for question_options (fix WR-01) | 02-01 Task 2 | COVERED |
| Phase 1 10-question re-home | 02-03 (includes full Test 1 set, upsert-updates old slugs) | COVERED |
| compose.yml postgres:16 fix | 02-01 Task 2 | COVERED |
| Per-set batching (one plan per test set) | 02-03..02-12 | COVERED |
| Per-set spot-check | Every question plan (02-03..02-12) has `checkpoint:human-verify` spot-check | COVERED |
| Aggregate QA (10-15 across sets) | 02-15 Task 2 | COVERED |
| Structural validation (validate.test.ts) | 02-01 Task 2 (creates test) | COVERED |
| Wave 0 test files (validate.test.ts, topics.test.ts) | 02-01 Task 2 | COVERED |
| seed transaction for rollback safety | 02-01 Task 1 | COVERED |
| DB instance mismatch (postgres:16 note) | 02-01 Task 2 | COVERED |

## CONTEXT (D-XX decisions from CONTEXT.md)

| Decision | Plan(s) | Status |
|----------|---------|--------|
| D-01: Author ALL 500 questions (full bank) | 02-03..02-12 (10 plans x 50 questions = 500) | COVERED |
| D-02: Note 500 not "~200" | Referenced in audit text | COVERED |
| D-03: Topics from handbook PDF chapters/sections | 02-02 Task 1 (PDF TOC extraction) + Task 2 (produce topics.json) | COVERED |
| D-04: Every question classified into one topic | 02-02 (manifest) + 02-03..02-12 (topicSlug per question) + 02-01 (topics.test.ts validates) | COVERED |
| D-05: Comprehensive flashcards for every topic | 02-13 (Part 1) + 02-14 (Part 2) | COVERED |
| D-06: Structural validation + sampled spot-check | 02-01 (validate.test.ts) + 02-15 (15-sample QA) + per-plan spot-checks | COVERED |
| D-07: Correct answers from marked answer in images | 02-03..02-12 (each action references "marked correct answer") | COVERED |

## Exclusions (not gaps)

| Item | Reason for Exclusion |
|------|---------------------|
| Media/diagram extraction from question images | Deferred in CONTEXT.md — Phase 3+ concern |
| Import tooling for bulk content | Deferred in CONTEXT.md — v2 requirement |
| DB-level "exactly one correct" constraint | Deferred in CONTEXT.md — Phase 1 review WR-02, optional hardening |
| attemptType enum + letter CHECK constraint | Deferred — WR-04 from Phase 1 review, not a PHASE 2 requirement |
| connect_timeout on postgres client | Deferred — WR-05 optional hardening |

## Self-Check

- [x] Every locked decision (D-01..D-07) has at least one task implementing it
- [x] Every requirement (DATA-02, DATA-04) appears in at least one plan's `requirements` field
- [x] Every RESEARCH.md feature/constraint has a corresponding plan
- [x] No deferred idea appears as a task in any plan
- [x] Discretion areas (batching, slug scheme, topic count) are handled reasonably
