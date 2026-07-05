# Roadmap: SG-FTT

## Overview

SG-FTT delivers a topic-wise study loop for the Singapore Final Theory Test: pick a topic, study its flashcards, and test yourself. The journey starts by standing up persistence (Postgres + ORM) and the core learning schema, then authoring the real FTT content bank (topics, flashcards, MCQs) from the official PDF and ~200 past-question images. On that foundation we build vertical user flows in the order learners rely on them: browse topics, study flashcards, take a topic quiz and review mistakes, take a full mock exam and review mistakes, and finally surface progress and weak topics from accumulated attempt history. Each phase after the foundation delivers an end-to-end, user-visible capability against the existing Next.js 16 App Router scaffold and the `make verify` quality gate.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Persistence Foundation** - Postgres + ORM configured with the core learning schema and a single repeatable seed command (completed 2026-07-02)
- [x] **Phase 2: Content Bank Authoring** - Real FTT topics, flashcards, and MCQs authored from the PDF + past-question images, organized by topic and seeded into the DB
- [x] **Phase 3: Topic Browsing** - Learner can browse FTT topics and open a topic to see its study/practice options (completed 2026-07-04)
- [x] **Phase 4: Flashcard Learning** - Learner can study a topic's flashcards, reveal answers, and mark known / not-known with marks persisted (completed 2026-07-04)
- [x] **Phase 5: Topic Quiz** - Learner can take a short per-topic multiple-choice quiz and see their score (completed 2026-07-04)
- [x] **Phase 6: Quiz Mistake Review** - Learner can review the quiz questions they got wrong with correct answers shown (completed 2026-07-04)
- [x] **Phase 7: Mock Exam** - Learner can take a full-length mock exam from a generated question set and see a pass/fail score (completed 2026-07-05)
- [x] **Phase 8: Exam Mistake Review** - Learner can review incorrect mock-exam answers with correct answers shown (completed 2026-07-05)
- [x] **Phase 9: Progress & Weak Topics** - Quiz and exam attempts persist to history and the learner can see their weakest topics (completed 2026-07-05)

## Phase Details

### Phase 1: Persistence Foundation

**Goal**: A Postgres database, an ORM (Prisma or Drizzle), and the core learning schema exist, with a single repeatable command that loads a seed dataset.
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: DATA-01, DATA-03
**Success Criteria** (what must be TRUE):

  1. A Postgres connection is configured via environment variables and the app can connect to it.
  2. Schema exists for Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, and FlashcardReview, applied via ORM migrations.
  3. A single command (e.g. a seed script wired into the Makefile) loads a seed dataset into the database and is safely re-runnable.
  4. `make verify` passes with the ORM and schema in place.

**Plans**: 4/4 plans complete
**Wave 1**

- [x] 01-01-PLAN.md — Test infra + tooling wiring (deps, Vitest config, Wave 0 DB test files, Makefile/verify.sh/gitignore/.env.example)
- [x] 01-02-PLAN.md — Drizzle schema (6 entities + QuestionOption), server-only lazy DB client, drizzle.config.ts, compose.yml

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 01-03-PLAN.md — [BLOCKING] Generate migrations and apply the schema to a live Postgres

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 01-04-PLAN.md — Idempotent seed pipeline + authored real starter content; make verify green end-to-end

### Phase 2: Content Bank Authoring

**Goal**: The real FTT content bank — topics, flashcards, and multiple-choice questions — is authored from the source PDF and ~200 past-question images and loaded into the database, with every item organized under a topic.
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: DATA-02, DATA-04
**Success Criteria** (what must be TRUE):

  1. A structured seed dataset of topics, flashcards, and MCQs derived from the FTT PDF and the ~200 past-question images exists in the repo.
  2. Every flashcard and every question belongs to exactly one topic in the FTT syllabus.
  3. Running the Phase 1 seed command loads the full authored content bank into the database.
  4. Each MCQ records its correct answer and answer options so it can be scored and reviewed later.

**Plans**: 15/15 plans complete
**Wave 1** *(independent — infrastructure + taxonomy)*

- [x] 02-01-PLAN.md — Seed pipeline glob/transaction/RETURNING + compose.yml + Wave 0 test files
- [x] 02-02-PLAN.md — Topic taxonomy from handbook PDF (content/seed/topics.json)

**Wave 2** *(depends on Wave 1 — content authoring, all parallel)*

- [x] 02-03-PLAN.md — Questions Test 1 (re-homes 10 existing + 40 new)
- [x] 02-04-PLAN.md — Questions Test 2
- [x] 02-05-PLAN.md — Questions Test 3
- [x] 02-06-PLAN.md — Questions Test 4
- [x] 02-07-PLAN.md — Questions Test 5
- [x] 02-08-PLAN.md — Questions Test 6
- [x] 02-09-PLAN.md — Questions Test 7
- [x] 02-10-PLAN.md — Questions Test 8
- [x] 02-11-PLAN.md — Questions Test 9
- [x] 02-12-PLAN.md — Questions Test 10
- [x] 02-13-PLAN.md — Flashcards Part 1 (first-half topics)
- [x] 02-14-PLAN.md — Flashcards Part 2 (second-half topics)

**Wave 3** *(depends on all Wave 1-2 plans)*

- [x] 02-15-PLAN.md — Aggregate QA + make seed + full test suite + spot-check + make verify

### Phase 3: Topic Browsing

**Goal**: A learner can browse the list of FTT theory topics and open a topic to see its available study and practice options.
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: TOPIC-01, TOPIC-02
**Success Criteria** (what must be TRUE):

  1. Learner can view a list of all FTT topics from the seeded content bank.
  2. Learner can open a topic and land on a topic page.
  3. The topic page shows the available options for that topic (study flashcards, take quiz), reflecting the content that exists for it.

**Plans**: 3/3 plans complete
**UI hint**: yes

**Wave 0** *(foundation)*

- [x] 03-01-PLAN.md — Foundation: shadcn init, DB queries (getTopicsWithCounts, getTopicBySlug), RTL + test scaffolds, layout nav bar

**Wave 1** *(parallel — depends on Wave 0)*

- [x] 03-02-PLAN.md — Home page SG-FTT welcome + Browse Topics CTA; /topics page with responsive card grid, TopicCard/TopicGrid/SkeletonCard components, loading skeleton
- [x] 03-03-PLAN.md — Topic detail page /topics/[slug] with breadcrumb, stats, CTAs; ComingSoon placeholders for /flashcards and /quiz routes; loading skeleton; not-found page

### Phase 4: Flashcard Learning

**Goal**: A learner can study a topic's flashcards one at a time, reveal answers, and mark each as known or not-known, with those marks saved and reflected on return.
**Mode:** mvp
**Depends on**: Phase 3
**Requirements**: CARD-01, CARD-02, CARD-03, CARD-04
**Success Criteria** (what must be TRUE):

  1. Learner can study a topic's flashcards one at a time.
  2. Learner can reveal the answer/back of a flashcard.
  3. Learner can mark a flashcard as "known" or "not known".
  4. Known / not-known marks for a topic persist and are reflected when the learner returns to that topic.

**Plans**: 2/2 plans complete
**UI hint**: yes
**Wave 0** *(foundation)*

- [x] 04-01-PLAN.md — Query module (getFlashcardSession, getLastSessionSummary), Server Action (saveFlashcardMark), test scaffolds

**Wave 1** *(depends on Wave 0 — UI layer)*

- [x] 04-02-PLAN.md — FlashcardCard, FlashcardSession, SessionSummary components; page.tsx replacement with return state, empty state, component tests

### Phase 5: Topic Quiz

**Goal**: A learner can start and complete a short multiple-choice quiz for a single topic and see their score at the end.
**Mode:** mvp
**Depends on**: Phase 3
**Requirements**: QUIZ-01, QUIZ-02, QUIZ-03
**Success Criteria** (what must be TRUE):

  1. Learner can start a short multiple-choice quiz for a single topic from that topic's page.
  2. Learner can answer each quiz question and advance through the quiz.
  3. Learner sees their score when the quiz ends.
  4. Quiz scoring logic lives in `lib/` (out of route components) and is unit-testable.

**Plans**: 2/2 plans complete
**UI hint**: yes

**Wave 0** *(foundation)*

- [x] 05-01-PLAN.md — Query module (getQuizQuestionsByTopicSlug) + Server Action (saveQuizAttempt) + test scaffolds

**Wave 1** *(depends on Wave 0 — UI layer)*

- [x] 05-02-PLAN.md — QuestionCard, ScoreSummary, QuizSession components; page.tsx replacement; component tests

### Phase 6: Quiz Mistake Review

**Goal**: After finishing a topic quiz, a learner can review the questions they got wrong with the correct answers shown.
**Mode:** mvp
**Depends on**: Phase 5
**Requirements**: QUIZ-04
**Success Criteria** (what must be TRUE):

  1. After a quiz ends, the learner can open a review of the questions they answered incorrectly.
  2. Each reviewed question shows the learner's answer and the correct answer.
  3. Questions answered correctly are not shown in the mistake review (or are clearly distinguished).

**Plans**: 0/1 plans executed

- [x] 06-01-PLAN.md

**UI hint**: yes

### Phase 7: Mock Exam

**Goal**: A learner can start a full-length mock theory exam built from a generated question set, answer and submit all questions, and see a score plus whether it passes the FTT threshold.
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: EXAM-01, EXAM-02, EXAM-03
**Success Criteria** (what must be TRUE):

  1. Learner can start a full-length mock exam with a question set generated from the content bank.
  2. Learner can answer all exam questions and submit the exam.
  3. Learner sees their exam score and a clear pass/fail result against the FTT threshold.
  4. Exam question-set generation and scoring logic live in `lib/` and are unit-testable.

**Plans**: TBD
**UI hint**: yes

### Phase 8: Exam Mistake Review

**Goal**: After submitting a mock exam, a learner can review the questions they got wrong with the correct answers shown.
**Mode:** mvp
**Depends on**: Phase 7
**Requirements**: EXAM-04
**Success Criteria** (what must be TRUE):

  1. After submitting a mock exam, the learner can open a review of the questions they answered incorrectly.
  2. Each reviewed exam question shows the learner's answer and the correct answer.
  3. Questions answered correctly are not shown in the mistake review (or are clearly distinguished).

**Plans**: TBD
**UI hint**: yes

### Phase 9: Progress & Weak Topics

**Goal**: Quiz and mock-exam attempts are persisted to an attempt history, and the learner can see which topics they are weakest in based on that history.
**Mode:** mvp
**Depends on**: Phase 5, Phase 7
**Requirements**: PROG-01, PROG-02
**Success Criteria** (what must be TRUE):

  1. Completing a topic quiz or a mock exam records a durable attempt (with per-question outcomes) in the database.
  2. Learner can view a progress view listing their weakest topics based on past quiz/exam performance.
  3. Weak-topic ranking updates as new attempts are recorded.
  4. Weak-topic aggregation logic lives in `lib/` and is unit-testable.

**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Persistence Foundation | 4/4 | Complete    | 2026-07-02 |
| 2. Content Bank Authoring | 15/15 | Complete    | 2026-07-04 |
| 3. Topic Browsing | 3/3 | Complete    | 2026-07-04 |
| 4. Flashcard Learning | 2/2 | Complete    | 2026-07-04 |
| 5. Topic Quiz | 2/2 | Complete    | 2026-07-04 |
| 6. Quiz Mistake Review | 1/1 | Complete    | 2026-07-04 |
| 7. Mock Exam | 1/1 | Complete    | 2026-07-05 |
| 8. Exam Mistake Review | 0/0 | Complete    | 2026-07-05 |
| 9. Progress & Weak Topics | 0/0 | Complete    | 2026-07-05 |
