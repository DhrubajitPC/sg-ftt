# Phase 3: Topic Browsing - Context

**Gathered:** 2026-07-04
**Status:** Ready for planning

## Phase Boundary

Build the first user-facing UI: a topic browsing page that lists all FTT theory topics and a topic detail page showing study/practice options (flashcards, quiz). TOPIC-01, TOPIC-02.

**In scope:** Two routes (topic list + topic detail), topic data from the Phase 1-2 persistence + content layers, card-grid layout, loading skeletons, navigation wiring from the home page.
**Out of scope:** Flashcard study UI (Phase 4), quiz UI (Phase 5), mock exam (Phase 7), auth (not in V1).

## Implementation Decisions

### UI Layout
- **D-01:** Topic list uses a **card grid** — responsive grid of topic cards with name, description, and question count.
- **D-02:** Navigation is **Home → /topics → /topics/[slug]** — the home page (/) links to the topic list; each topic card links to its detail page.
- **D-03:** Topic detail shows **name, description, flashcard count, question count, and two CTA buttons** ("Study Flashcards" and "Take Quiz"). CTAs link to future routes (disabled or placeholder for now — their targets land in Phase 4/5).
- **D-04:** Loading states use **skeleton/shimmer cards**; empty state shows a message if no topics exist.

### Claude's Discretion
- Exact grid layout (2-3 columns at desktop, responsive single-column at mobile).
- Card component design — lean, clean with Tailwind. Use server components for data fetching, keep domain logic in `lib/`.
- CTA button implementation (link to future route, or disabled button with tooltip — decide during planning).
- Route structure: `app/topics/page.tsx` (list) + `app/topics/[slug]/page.tsx` (detail). Shared layout if needed.

## Canonical References

- `.planning/REQUIREMENTS.md` — TOPIC-01, TOPIC-02
- `lib/db/schema.ts` — topics, flashcards, questions tables (query for counts)
- `lib/db/client.ts` — server-only DB client
- `content/seed/topics.json` — the 9 topics to display
- `node_modules/next/dist/docs/` — MANDATORY: read before writing Next.js App Router code (AGENTS.md warning)
- `.planning/codebase/ARCHITECTURE.md` — keep domain logic in `lib/`, out of route components

## Existing Code Insights

- `lib/db/` — persistence layer from Phase 1: Drizzle client + schema. Query topics with `db.select().from(topics)` in server components.
- No `components/` directory yet — this phase will create the first reusable UI components (TopicCard, etc.).
- No existing routes beyond the placeholder home page (`app/page.tsx`).

---
*Phase: 3-Topic Browsing*
*Context gathered: 2026-07-04 (inline, quick discussion)*
