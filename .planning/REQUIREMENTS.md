# Requirements: SG-FTT

**Defined:** 2026-07-02
**Core Value:** Topic-wise learning and quizzes — pick a topic, study its flashcards, and immediately test yourself, quickly seeing what you know and where you're weak.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Data & Content

- [ ] **DATA-01**: Persistence layer (Postgres + ORM) is configured with a schema covering Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, and FlashcardReview
- [ ] **DATA-02**: FTT content is authored from the source PDF and ~200 past-question images into a structured seed dataset (topics, flashcards, multiple-choice questions)
- [ ] **DATA-03**: The seed dataset loads into the database via a single repeatable command
- [ ] **DATA-04**: Content is organized by topic so every flashcard and question belongs to a topic in the FTT syllabus

### Topic Browsing

- [ ] **TOPIC-01**: User can browse the list of FTT theory topics
- [ ] **TOPIC-02**: User can open a topic and see its available study and practice options (flashcards, quiz)

### Flashcard Learning

- [ ] **CARD-01**: User can study a topic's flashcards one at a time
- [ ] **CARD-02**: User can reveal the answer/back of a flashcard
- [ ] **CARD-03**: User can mark a flashcard as "known" or "not known"
- [ ] **CARD-04**: A user's known / not-known marks for a topic are saved and reflected on return

### Topic Quiz

- [ ] **QUIZ-01**: User can start a short multiple-choice quiz for a single topic
- [ ] **QUIZ-02**: User can answer each quiz question and advance through the quiz
- [ ] **QUIZ-03**: User sees their score when the quiz ends
- [ ] **QUIZ-04**: User can review the questions they got wrong, with the correct answers shown

### Mock Exam

- [ ] **EXAM-01**: User can start a full-length mock theory exam with a generated question set drawn from the bank
- [ ] **EXAM-02**: User can answer all exam questions and submit the exam
- [ ] **EXAM-03**: User sees their exam score and whether it passes the FTT threshold
- [ ] **EXAM-04**: User can review incorrect exam answers with the correct answers shown

### Review & Progress

- [ ] **PROG-01**: Quiz and mock-exam attempts are persisted to an attempt history
- [ ] **PROG-02**: User can see which topics they are weakest in, based on past quiz/exam performance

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
| DATA-01 | TBD | Pending |
| DATA-02 | TBD | Pending |
| DATA-03 | TBD | Pending |
| DATA-04 | TBD | Pending |
| TOPIC-01 | TBD | Pending |
| TOPIC-02 | TBD | Pending |
| CARD-01 | TBD | Pending |
| CARD-02 | TBD | Pending |
| CARD-03 | TBD | Pending |
| CARD-04 | TBD | Pending |
| QUIZ-01 | TBD | Pending |
| QUIZ-02 | TBD | Pending |
| QUIZ-03 | TBD | Pending |
| QUIZ-04 | TBD | Pending |
| EXAM-01 | TBD | Pending |
| EXAM-02 | TBD | Pending |
| EXAM-03 | TBD | Pending |
| EXAM-04 | TBD | Pending |
| PROG-01 | TBD | Pending |
| PROG-02 | TBD | Pending |

**Coverage:**
- v1 requirements: 20 total
- Mapped to phases: 0 (pending roadmap)
- Unmapped: 20 ⚠️

---
*Requirements defined: 2026-07-02*
*Last updated: 2026-07-02 after initial definition*
