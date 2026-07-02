---
phase: 02-content-bank-authoring
plan: 02
subsystem: content-pipeline
tags:
  - topics
  - taxonomy
  - seed
  - handbook
  - pdf
  - FTT-syllabus
requires:
  - 02-01-PLAN.md (Wave 0 test files, seed pipeline)
  - 02-RESEARCH.md (handbook content research)
  - 02-VALIDATION.md (Wave 0 test specs)
provides:
  - content/seed/topics.json (canonical FTT topic taxonomy, 9 topics)
affects:
  - all subsequent content bank plans (02-03 through 02-15) reference topics via slug
tech-stack:
  added: []
  patterns:
    - "content/seed/*.json single-file seed data with empty flashcards/questions arrays"
    - "SeedData interface with topics[] as authoritative topic spine"
key-files:
  created:
    - content/seed/topics.json
  modified: []
requirements:
  - DATA-04
decisions:
  - "D-03 maintained: topics derived from handbook PDF's chapter/section structure"
  - "9 topics identified from the FTT 9th Edition TOC, in handbook order"
  - "Merged roadside checks and breakdowns into 'basic-driving-techniques' as sub-sections"
  - "No standalone 'safe-driving' topic: content distributes across 'driving-in-traffic' and 'basic-driving-techniques'"
metrics:
  duration: ~2h
  completed_date: "2026-07-02"
status: complete
---

# Phase 2 Plan 2: FTT Topic Taxonomy from Handbook PDF Summary

**Nine canonical FTT topics extracted from the official handbook PDF table of contents, serialized as a seed manifest with slug, name, and description, and verified against the handbook structure.**

## Performance

- **Duration:** ~2 hours (including human verification approval)
- **Started:** 2026-07-02
- **Completed:** 2026-07-02
- **Tasks:** 3 total (2 auto, 1 checkpoint)
- **Files created:** 1

## Accomplishments

- Extracted chapter/section structure from the FTT 9th Edition handbook PDF (118 pages) using pdftotext
- Distilled 9 distinct topics in handbook TOC order, with appropriate subsection merges
- Produced `content/seed/topics.json` with all required fields (slug, name, description) per the SeedData interface
- Each description is a substantive 1-2 sentence summary of the topic's content, drawn from the handbook's own section text
- All slugs are unique, kebab-case, under 100 characters
- Human verified and approved the taxonomy against the handbook TOC

## Topic List

| # | Slug | Name |
|---|------|------|
| 1 | vehicle-controls | Operation of Vehicle Controls |
| 2 | basic-driving-techniques | Basic Driving Techniques |
| 3 | driving-in-traffic | Driving in Traffic |
| 4 | the-driving-test | The Driving Test |
| 5 | learner-driver-restrictions | Restrictions on Learner Drivers |
| 6 | vehicle-maintenance | Vehicle Maintenance |
| 7 | light-goods-vehicles | Light Goods Vehicles |
| 8 | traffic-enforcement-cameras | Traffic Light Surveillance Camera |
| 9 | courteous-driving | Courteous Driving |

## Task Results

### Task 1: Extract FTT handbook chapter/section structure (research step)

**Status:** Complete. Handbook TOC and chapter headings extracted via pdftotext. A structured working list of 9 topics was prepared for serialization.

**Key observations:**
- The handbook's 9 chapters map directly to 9 distinct FTT syllabus topics
- Subsections within chapters (e.g., roadside checks, breakdowns within Basic Driving Techniques) are merged into their parent topic to avoid overly granular topics
- No "Safe Driving" standalone chapter exists in the handbook — content from the old `safe-driving` slug distributes across `basic-driving-techniques` and `driving-in-traffic`
- Topics are ordered according to the handbook's table of contents

### Task 2: Produce content/seed/topics.json

**Status:** Complete. `content/seed/topics.json` written with 9 topics, each having slug, name, and description. Empty `flashcards: []` and `questions: []` arrays included per SeedData interface requirement.

**Validations performed:**
```
node -e "const t = require('./content/seed/topics.json'); console.log(t.topics.length, 'topics')"
=> 9 topics
node -e "const t = require('./content/seed/topics.json'); const slugs = t.topics.map(x => x.slug); console.log(new Set(slugs).size === slugs.length ? 'unique slugs' : 'DUPLICATES')"
=> unique slugs
```

**Slug mapping for Phase 1 questions:** The 10 existing Phase 1 questions used the topic slug `safe-driving`. There is no "Safe Driving" chapter in the handbook. Content that would fall under "Safe Driving" is distributed across:
- `basic-driving-techniques` (defensive driving maneuvers, checking procedures)
- `driving-in-traffic` (road conditions, other road users, expressway driving)

When the 10 existing questions are re-homed in a future plan, each question's topic will need to be individually reassessed and remapped to the correct handbook topic.

**Commit:** `0040b20`

### Task 3: Human verification checkpoint

**Status:** Approved. User reviewed the 9 topics against the handbook TOC and confirmed: "Approved (topics are correct)."

## Verification Results

| Check | Result |
|-------|--------|
| topics.json exists with N >= 8 topics | PASS (9 topics) |
| All slugs unique | PASS |
| Human approval of taxonomy | PASS |

## Deviations from Plan

None — plan executed exactly as written.

## Decisions Made

- **9 topics** from the handbook's 9 chapters — this is fewer than the 8-20 range target but matches the actual FTT syllabus structure (per D-03, the handbook is authoritative)
- **Subsection merges**: Sections like "Roadside Checks" and "Breakdowns" within the "Basic Driving Techniques" chapter remain within that topic rather than being split into separate topics
- **No standalone "Safe Driving" slug**: The old `safe-driving` slug from Phase 1 placeholder content does not correspond to a handbook chapter; questions using it need remapping in a future plan

## Known Stubs

None. `content/seed/topics.json` is a complete topic manifest with all fields populated; `flashcards: []` and `questions: []` are intentional empty arrays per the SeedData interface contract (questions and flashcards are authored in subsequent plans).

## Threat Surface

No new threat surface introduced. The topic manifest is a read-only JSON file consumed by the seed pipeline's validateSeedData function, which performs structural validation before any DB write (T-02-01). Incorrect slug naming (T-02-03) would be caught by topics.test.ts topic-mapping tests.

## Tracking Commit

**Plan metadata:** `93ab6cb` (docs: complete plan 02 topic taxonomy)

## Self-Check: PASSED

- [x] content/seed/topics.json exists with 9 topics
- [x] Commit 0040b20 exists in git log (task 2)
- [x] Commit 93ab6cb exists in git log (plan metadata)
- [x] All slugs are unique
- [x] Human verified and approved the taxonomy
- [x] STATE.md updated (completed_plans: 6, plan: 3 of 15)
- [x] ROADMAP.md updated (02-02 marked complete)
