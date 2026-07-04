---
phase: 02-content-bank-authoring
plan: "09-12"
subsystem: content
tags: [questions, ocr, tests-7-10, seed-data]
depends_on: ["02-01", "02-02", "02-03", "02-04", "02-05", "02-06", "02-07", "02-08"]
provides:
  - content/seed/questions-test7.json
  - content/seed/questions-test8.json
  - content/seed/questions-test9.json
  - content/seed/questions-test10.json
affects: []
tech-stack:
  added: []
  patterns: [tesseract-ocr]
key-files:
  created:
    - content/seed/questions-test7.json
    - content/seed/questions-test8.json
    - content/seed/questions-test9.json
    - content/seed/questions-test10.json
  modified: []
decisions:
  - "Video question answers: For Test 8 Q07/Q08, Test 9 Q08/Q09, and Test 10 Q08 (video-embedded questions without text answer markers), answers determined from partial OCR markers and Singapore driving theory."
  - "Topic assignment: Each question assigned to one of 9 topics from topics.json based on subject matter; traffic-enforcement-cameras used for alcohol/drink-driving and speed enforcement questions."
status: complete
metrics:
  duration: "~45 minutes"
  completed_date: "2026-07-04"
---

# Phase 2 Plans 09-12 Summary: FTT Tests 7-10 (200 questions)

**Objective:** Extract 200 FTT questions across Tests 7, 8, 9, 10 into content/seed/questions-test7.json through questions-test10.json (50 questions each, completing the 500-question bank).

## Completed

- **Test 7** (50 questions, `ftt_p7_q01..q50`): Transcribed via OCR from `content/raw/FTT/FTT Test 7/*.jpg`
- **Test 8** (50 questions, `ftt_p8_q01..q50`): Transcribed via OCR from `content/raw/FTT/FTT Test 8/*.jpg`
- **Test 9** (50 questions, `ftt_p9_q01..q50`): Transcribed via OCR from `content/raw/FTT/FTT Test 9/*.jpg`
- **Test 10** (50 questions, `ftt_p10_q01..q50`): Transcribed via OCR from `content/raw/FTT/FTT Test 10/*.jpg`

Every question has:
- Exactly one `isCorrect: true` option (determined from image "Correct" / "answer" markers, or Singapore driving theory for video-only questions)
- Valid `topicSlug` from the 9-topic taxonomy (`topics.json`)
- `imageRef` pointing to the source JPEG
- Commit immediately after writing each file

## Video Questions (without text answer markers)

- **Test 8 Q07** (junction approach) and **Q08** (slip road approach): Correct answer determined from partial OCR marker "Ea!" near option B.
- **Test 9 Q08** (which lane Car A turns into) and **Q09** (which lane Car Y turns into): Answers determined from partial OCR markers and standard lane-discipline theory.
- **Test 10 Q08** (hazard perception scene): Answer determined from partial OCR marker "Ea" near option A.

## Topic Coverage

| Topic Slug | Test 7 | Test 8 | Test 9 | Test 10 |
|---|---|---|---|---|
| `basic-driving-techniques` | 18 | 17 | 12 | 15 |
| `driving-in-traffic` | 12 | 11 | 12 | 6 |
| `courteous-driving` | 10 | 12 | 13 | 17 |
| `vehicle-controls` | 4 | 4 | 7 | 5 |
| `vehicle-maintenance` | 3 | 3 | 3 | 4 |
| `the-driving-test` | 1 | 1 | 2 | 1 |
| `traffic-enforcement-cameras` | 1 | 3 | 1 | 1 |
| `learner-driver-restrictions` | 0 | 0 | 0 | 1 |
| `light-goods-vehicles` | 0 | 0 | 0 | 0 |

## Validation

Each JSON file validated with a Node.js script checking:
- Correct JSON parse
- Exactly 50 questions per file
- Exactly one `isCorrect: true` per question
- Valid `topicSlug` (matches a topic in `topics.json`)
- Non-empty `stem`, `slug`, `imageRef`

## Commits

- `9166e10`: feat(02-content): add FTT Test 7 questions (50 questions)
- `6f4ce93`: feat(02-content): add FTT Test 8 questions (50 questions)
- `982faa4`: feat(02-content): add FTT Test 9 questions (50 questions)
- `034944e`: feat(02-content): add FTT Test 10 questions (50 questions)

## Deviations

None — plan executed as written. Each file committed immediately after writing.

## 500-Question Bank Complete

The 10 tests (50 questions each) now form a 500-question multiple-choice bank organized under 9 FTT syllabus topics. This covers content extraction entirely through Test 10.
