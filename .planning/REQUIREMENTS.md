# Requirements: SG-FTT

**Defined:** 2026-07-02
**Core Value:** Topic-wise learning and quizzes — pick a topic, study its flashcards, and immediately test yourself, quickly seeing what you know and where you're weak.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Data & Content

- [x] **DATA-01**: Persistence layer (Postgres + ORM) is configured with a schema covering Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, and FlashcardReview
- [x] **DATA-02**: FTT content is authored from the source PDF and ~200 past-question images into a structured seed dataset (topics, flashcards, multiple-choice questions)
- [x] **DATA-03**: The seed dataset loads into the database via a single repeatable command
- [x] **DATA-04**: Content is organized by topic so every flashcard and question belongs to a topic in the FTT syllabus

### Topic Browsing

- [x] **TOPIC-01**: User can browse the list of FTT theory topics
- [x] **TOPIC-02**: User can open a topic and see its available study and practice options (flashcards, quiz)

### Flashcard Learning

- [x] **CARD-01**: User can study a topic's flashcards one at a time
- [x] **CARD-02**: User can reveal the answer/back of a flashcard
- [x] **CARD-03**: User can mark a flashcard as "known" or "not known"
- [x] **CARD-04**: A user's known / not-known marks for a topic are saved and reflected on return

### Topic Quiz

- [x] **QUIZ-01**: User can start a short multiple-choice quiz for a single topic
- [x] **QUIZ-02**: User can answer each quiz question and advance through the quiz
- [x] **QUIZ-03**: User sees their score when the quiz ends
- [x] **QUIZ-04**: User can review the questions they got wrong, with the correct answers shown

### Mock Exam

- [x] **EXAM-01**: User can start a full-length mock theory exam with a generated question set drawn from the bank
- [x] **EXAM-02**: User can answer all exam questions and submit the exam
- [x] **EXAM-03**: User sees their exam score and whether it passes the FTT threshold
- [x] **EXAM-04**: User can review incorrect exam answers with the correct answers shown

### Review & Progress

- [x] **PROG-01**: Quiz and mock-exam attempts are persisted to an attempt history
- [x] **PROG-02**: User can see which topics they are weakest in, based on past quiz/exam performance

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Learning Enhancements

- **SRS-01**: Spaced-repetition scheduling for flashcard review
- **CONTENT-IMPORT-01**: Import tooling for bulk-loading additional flashcards/questions from external sources

### Accounts

- **ACCT-01**: User accounts with per-user progress isolation
- **ACCT-02**: Sync progress across devices

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Runtime AI-generated questions | Content is authored offline into a fixed bank; no live generation in the app |
| Authentication / user accounts | V1 is single shared access; not core to the study loop |
| Payments or subscriptions | Not needed to validate the learning value |
| Social features / leaderboards | Out of scope for V1 focus |
| Native mobile apps | Web-first |
| Instructor / admin dashboards | No content-management UI in V1 |
| Automated scraping / import tooling | Content is a hand-curated seed; import tooling deferred to v2 |
| Advanced spaced-repetition algorithms | Simple known / not-known marking only for V1 |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DATA-01 | Phase 1 | Complete |
| DATA-02 | Phase 2 | Complete |
| DATA-03 | Phase 1 | Complete |
| DATA-04 | Phase 2 | Complete |
| TOPIC-01 | Phase 3 | Complete |
| TOPIC-02 | Phase 3 | Complete |
| CARD-01 | Phase 4 | Complete |
| CARD-02 | Phase 4 | Complete |
| CARD-03 | Phase 4 | Complete |
| CARD-04 | Phase 4 | Complete |
| QUIZ-01 | Phase 5 | Complete |
| QUIZ-02 | Phase 5 | Complete |
| QUIZ-03 | Phase 5 | Complete |
| QUIZ-04 | Phase 6 | Complete |
| EXAM-01 | Phase 7 | Complete |
| EXAM-02 | Phase 7 | Complete |
| EXAM-03 | Phase 7 | Complete |
| EXAM-04 | Phase 8 | Complete |
| PROG-01 | Phase 9 | Complete |
| PROG-02 | Phase 9 | Complete |

**Coverage:**

- v1 requirements: 20 total
- Mapped to phases: 20
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-02*
*Last updated: 2026-07-02 after roadmap creation (traceability populated)*
