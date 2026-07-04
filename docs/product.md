# SG-FTT Product Overview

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

