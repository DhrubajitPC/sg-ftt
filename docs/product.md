# SG-FTT Product Overview

## Register

product

## Platform

web

## Purpose

SG-FTT is a web application for helping learners prepare for the Singapore Final Theory Test (FTT) through flashcards, topic-based quizzes, and mock exams.

## Target user

A learner preparing for the Singapore FTT who wants a faster way to study theory concepts, practice questions, and identify weak areas.

## V1 scope

Version 1 focuses on four learning flows:

1. Topic browsing
   Users can browse the theory syllabus by topic.

2. Flashcard learning
   Users can study flashcards within a topic and mark whether they know or do not know a card.

3. Topic quiz
   Users can answer a short quiz for a single topic and review incorrect answers afterward.

4. Mock exam
   Users can attempt a full-length mock theory exam and review their score and mistakes.

## Core product goals

* Make theory study less tedious than reading a handbook.
* Help learners identify weak topics quickly.
* Support repeated practice through short quizzes and full mock exams.
* Keep the learning experience simple enough to use frequently.

## Non-goals for V1

The following are explicitly out of scope for V1:

* social features or leaderboards
* payments or subscriptions
* AI-generated questions at runtime
* mobile apps
* instructor/admin dashboards
* scraping or automatically importing external question banks
* advanced spaced repetition algorithms

## Content model assumptions for V1

V1 will use a small starter dataset stored in the application database. The content model should support future import of additional flashcards and questions, but import tooling is not required in the first version.

## Success criteria for V1

V1 is considered successful if a user can:

* open the app
* browse at least one topic
* study flashcards for that topic
* complete a topic quiz
* complete a mock exam
* review their mistakes and scores

## Brand Personality

Calm, focused, confident. The interface stays quiet so attention stays on the current question or card. Voice is plain, direct, and unhurried. Feedback is factual and steady: a wrong answer is information, not a setback. Progress is shown plainly, never celebrated loudly.

## Anti-references

* Gamified Duolingo-style learning apps: no mascots, confetti, XP, streak-pressure mechanics, or cartoon energy. Motivation comes from visible mastery, not game loops.

## Design Principles

1. **The question is the interface.** During a study or quiz session, the current card or question owns the screen; navigation and chrome recede.
2. **Wrong answers are the product.** Mistake review is where learning happens — review flows get first-class design attention, never bolted on.
3. **One tap from studying.** Minimal ceremony between opening the app and the first card; frequent short sessions are the usage model.
4. **Progress without pressure.** Show mastery and weak topics plainly and honestly; no guilt loops or streak anxiety.
5. **Earned familiarity.** Standard affordances users already know from good tools; consistency over novelty.

## Accessibility & Inclusion

No formal WCAG commitment for V1. Follow good defaults as a craft baseline: readable body-text contrast (≥4.5:1), visible focus states, reduced-motion alternatives for animations, comfortable touch targets for phone study sessions, and never encoding right/wrong by color alone.

