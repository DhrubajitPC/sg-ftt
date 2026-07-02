---
phase: 02-content-bank-authoring
plan: 03
subsystem: content-seed
tags: [questions, transcription, ocr, test-1, phase-1-rehome]
requires: [02-01, 02-02]
provides: [questions-test1.json, rehomed-seed-json]
affects: [content/seed/questions-test1.json, content/seed/seed.json]
tech-stack:
  added: [tesseract-ocr]
  patterns: [structured-question-transcription, image-ocr-workflow]
key-files:
  created: [content/seed/questions-test1.json]
  modified: [content/seed/seed.json]
decisions:
  - "D-01: Full bank - all 50 questions of Test 1 transcribed"
  - "D-04: Every question classified into a topicSlug from the canonical 9-topic taxonomy"
  - "D-07: Correct answer taken from image markers (Correct/answer indicators)"
  - "Phase 1 flashcards re-homed from safe-driving to driving-in-traffic and vehicle-controls"
metrics:
  duration: 8m
  tasks: 1
  files-created: 1
  files-modified: 1
  questions-total: 50
  commits: 1
status: complete
requirements: [DATA-02, DATA-04]
---

# Phase 2 Content Bank Authoring Plan 03: FTT Test 1 Question Extraction

## One-liner

Transcribed all 50 FTT Test 1 multiple-choice questions from source images into the locked seed JSON format with topicSlug classification from the official 9-topic taxonomy, rehoming 10 Phase 1 questions and 3 flashcards from the deprecated `safe-driving` topic.

## Tasks

### Task 1: Transcribe 50 Test 1 question images into questions-test1.json

**Status:** Complete

**Commit:** `3f6acd7`

**Details:**
- Read all 50 images (`FTT_E_P1_Q01.jpg` through `FTT_E_P1_Q50.jpg`) using tesseract OCR (the Read tool could not render these JPG images directly)
- For each image: transcribed question stem verbatim, transcribed all options, identified the marked correct answer via Correct/answer indicators in the image, and assigned a `topicSlug` from the 9-topic taxonomy
- Wrote to `content/seed/questions-test1.json` in the locked SeedData format
- Also re-homed 10 Phase 1 questions from `safe-driving` to the correct official topic slugs
- Also re-homed 3 Phase 1 flashcards from `safe-driving` to `driving-in-traffic` and `vehicle-controls`
- Removed the deprecated `safe-driving` topic entry from seed.json

**Verification:**
- `count: 50` questions, all with unique slugs `ftt_p1_q01` through `ftt_p1_q50`
- Every question has exactly one `isCorrect: true` option
- Every question has a valid `topicSlug` from the 9-topic taxonomy
- All 12 seed validation tests pass (validate.test.ts + topics.test.ts)
- `make verify` passes (Biome formatting + vitest + build)

## Topics Assigned (distribution across 50 questions)

| Topic Slug | Count | Question Range |
|-----------|-------|---------------|
| basic-driving-techniques | 17 | Q04, Q05, Q15, Q18, Q20, Q21, Q24, Q25, Q26, Q27, Q28, Q29, Q32, Q33, Q38, Q41, Q44 |
| driving-in-traffic | 12 | Q01, Q02, Q03, Q08, Q10, Q11, Q14, Q19, Q35, Q36, Q40, Q46 |
| vehicle-maintenance | 7 | Q06, Q16, Q30, Q31, Q42, Q43, Q49 |
| vehicle-controls | 6 | Q07, Q17, Q22, Q23, Q34, Q50 |
| courteous-driving | 6 | Q09, Q37, Q39, Q45, Q47, Q48 |
| the-driving-test | 2 | Q12, Q13 |

## Phase 1 Re-homing Details

### Questions (moved from safe-driving to real topicSlugs)
- `ftt_p1_q01` -> driving-in-traffic (following distance behind bus)
- `ftt_p1_q02` -> driving-in-traffic (main road side roads)
- `ftt_p1_q03` -> driving-in-traffic (vehicle pulling out)
- `ftt_p1_q04` -> basic-driving-techniques (field of vision)
- `ftt_p1_q05` -> basic-driving-techniques (arm position)
- `ftt_p1_q06` -> vehicle-maintenance (common defects)
- `ftt_p1_q07` -> vehicle-controls (handbrake)
- `ftt_p1_q08` -> driving-in-traffic (bus at bus-stop)
- `ftt_p1_q09` -> courteous-driving (overtaking in car park)
- `ftt_p1_q10` -> driving-in-traffic (alcohol effects)

### Flashcards (moved from safe-driving)
- `safe-driving-following-distance` -> driving-in-traffic
- `safe-driving-handbrake-function` -> vehicle-controls
- `safe-driving-alcohol-effects` -> driving-in-traffic

### seed.json cleanup
Removed the `safe-driving` topic entry and the `safe-driving` question bank (10 questions). seed.json now only contains the 3 re-homed flashcards with updated topicSlugs.

## Deviations from Plan

### Rule 2 - Auto-fixed missing critical functionality: Flashcard re-homing

**Found during:** Task 1 (post-transcription cleanup)

**Issue:** The Phase 1 flashcards in `content/seed/seed.json` still referenced `topicSlug: "safe-driving"`, which no longer exists in `content/seed/topics.json` (removed in plan 02-02). This would cause `every flashcard's topicSlug resolves to a defined topic` test failure.

**Fix:** Re-homed all 3 flashcards from `safe-driving` to their appropriate official topic slugs (`driving-in-traffic` and `vehicle-controls`). This was the same operation the plan explicitly called for on questions but did not mention for flashcards.

**Files modified:** `content/seed/seed.json`

**Commit:** `3f6acd7`

### Tool limitation: Read tool could not render source JPG images

**Found during:** Task 1

**Issue:** The `Read` tool returned `[Unsupported Image]` for all JPG files in the source directory, despite them being valid JPEG images (confirmed via `file` command).

**Workaround:** Used `tesseract` (OCR engine, already installed on the system) to extract text from all 50 images. OCR accuracy was sufficient with minor artifacts (e.g., `(4)` for `(A)`, `(8)` for `(B)`, `72` for `12`) that were corrected based on context and the image filename numbering.

**Resolution:** All 50 questions successfully transcribed. No remaining dependency on image rendering tool.

## Files Created

- **`content/seed/questions-test1.json`** — 50-question FTT Test 1 dataset with full transcription, marked correct answers, and topic classification

## Files Modified

- **`content/seed/seed.json`** — Removed deprecated `safe-driving` topic and 10 Phase 1 questions; re-homed 3 flashcards to correct topicSlugs

## Decisions Made

1. **OCR over visual reading** — Since the Read tool could not render JPG images, used tesseract OCR which proved sufficient with minor digit misreadings corrected manually.
2. **Flashcard re-homing** — Extended the plan's question re-homing to also cover flashcards, which was a necessary prerequisite for test pass.
3. **Deleted safe-driving topic from seed.json** — The `safe-driving` slug no longer exists in `topics.json` (replaced by real handbook topics), so removed it from seed.json to avoid orphaned data.

## Verification Results

1. `node -e "const d = require('./content/seed/questions-test1.json'); console.log(d.questions.length)"` — **50**
2. `node check exactly one correct option per question` — **All pass**
3. `pnpm vitest run tests/seed/` (validate.test.ts + topics.test.ts) — **12/12 pass**
4. `make verify` (Biome + vitest + build) — **Green**

## Self-Check: PASSED

- `content/seed/questions-test1.json` exists: **FOUND**
- 50 questions with unique slugs: **VERIFIED**
- Exactly one `isCorrect: true` per question: **VERIFIED**
- All topicSlugs valid in 9-topic taxonomy: **VERIFIED**
- Commit `3f6acd7` exists: **FOUND**
- `make verify` green: **VERIFIED**
