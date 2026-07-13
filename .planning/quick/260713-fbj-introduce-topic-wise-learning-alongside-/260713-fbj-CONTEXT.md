# Quick Task 260713-fbj: Introduce topic-wise learning alongside the existing flashcards — Context

**Gathered:** 2026-07-13
**Status:** Ready for planning

<domain>
## Task Boundary

Introduce topic-wise learning alongside the existing flashcards: users can open a topic and see all its learning content in one place — a readable study view, in addition to the existing one-at-a-time flashcard session.

</domain>

<decisions>
## Implementation Decisions

### Content scope
- The study view shows BOTH: flashcard content rendered as readable study notes, AND the topic's full question bank as a Q&A reference with correct answers marked.
- Rationale: only 5 of 9 topics currently have flashcards, but all topics have questions — including questions makes the study view useful for every topic.

### Placement & navigation
- A dedicated new route: `/topics/[slug]/learn`, with its own "Study notes"-style CTA on the topic detail page, alongside the existing Flashcards and Quiz entry points.
- The topic page stays a clean hub; the learn page is the "all content in one place" destination.

### Layout & density
- Single readable scrolling page with clear section headings (notes first, then questions) — everything visible, no accordions/tabs.
- Include a lightweight in-page navigation aid appropriate for long topics (e.g. section links / counts), per the "Single scroll + nav" choice.
- Match the calm/focused/confident design register (docs/product.md, DESIGN.md).

### Claude's Discretion
- Exact visual treatment of notes and Q&A items (cards vs list rows), within existing DESIGN.md tokens and components.
- How correct answers are marked in the Q&A reference (should reuse the Go Green verdict pattern from the quiz UI; color never the only channel).
- Handling of question reference images (existing spoiler-free imageRef pattern exists in QuestionCard — reuse as appropriate).
- Empty-state copy for topics with no flashcards (questions-only topics).

</decisions>

<specifics>
## Specific Ideas

- Existing entry points on the topic page: Flashcards session and Quiz (plus the recently added full-quiz CTA) — the new Learn CTA joins these.
- This is a read-only study surface: no progress tracking, scoring, or persistence changes in scope.

</specifics>

<canonical_refs>
## Canonical References

- `docs/product.md` — product strategy and design register
- `DESIGN.md` — visual design system (Signal Blue / Go Green / Stop Red, zinc neutrals, typography, components)

</canonical_refs>
