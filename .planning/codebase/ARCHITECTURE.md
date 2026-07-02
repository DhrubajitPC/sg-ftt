<!-- refreshed: 2026-07-02 -->
# Architecture

**Analysis Date:** 2026-07-02

## System Overview

SG-FTT is a monolithic Next.js 16.2.10 application following the App Router pattern. The application serves as a single-repository solution combining frontend UI, server-side routes, and database access for the Singapore Final Theory Test (FTT) learning platform.

```text
┌──────────────────────────────────────────────────────────────────┐
│                    Next.js App Router (v16.2.10)                  │
│  React 19 Server/Client Components + Tailwind CSS UI             │
├──────────────────────┬──────────────────────┬────────────────────┤
│  Route Handlers      │  Server Components   │  Client Components │
│  `app/api/*`         │  `app/*/page.tsx`    │  Interactive UI    │
│  (Future)            │  (Server-side)       │  `app/*/layout.tsx`│
└────────────┬─────────┴────────────┬─────────┴──────────┬─────────┘
             │                      │                    │
             ▼                      ▼                    ▼
┌──────────────────────────────────────────────────────────────────┐
│                    Application Logic Layer                        │
│  `lib/` — Domain logic, data access, validators, utilities       │
│  (Not yet implemented — planned structure)                        │
└──────────────────────┬───────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────────────┐
│              Persistence & External Services                      │
│  Database (Postgres) + Prisma/Drizzle ORM                        │
│  (Not yet configured)                                             │
└──────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Root Layout | App shell, font setup, metadata, global styles | `app/layout.tsx` |
| Home Page | Landing page — currently placeholder | `app/page.tsx` |
| Global Styles | Tailwind CSS configuration and theme variables | `app/globals.css` |

## Pattern Overview

**Overall:** Monolithic Next.js App Router with planned vertical slicing into domain areas (topics, flashcards, quizzes, exams, progress).

**Key Characteristics:**
- Single Next.js repository combining frontend and backend
- TypeScript with strict mode enabled
- Server-side rendering and React Server Components by default
- Client-side interactivity via React 19 with Experimental React Compiler enabled
- Tailwind CSS 4 for styling with PostCSS integration
- Biome for formatting/linting with Next.js and React recommended rules
- Deterministic verification via `make verify` contract

## Layers

**Presentation Layer:**
- Purpose: React Server Components and Client Components rendering UI
- Location: `app/` directory with Next.js App Router file conventions
- Contains: Route definitions, layout wrappers, page components
- Depends on: Application Logic layer (when built), external APIs
- Used by: Browser clients

**Application Logic Layer (Planned):**
- Purpose: Domain-specific business logic, data validation, orchestration
- Location: `lib/` directory (structure TBD during implementation)
- Contains: Validator functions, scoring logic, content selection helpers, utility functions
- Depends on: Persistence layer, external services
- Used by: Route handlers, server components

**Persistence Layer (Not yet configured):**
- Purpose: Database access and data modeling
- Location: TBD (likely `lib/db/` or root-level Prisma/Drizzle config)
- Contains: ORM models, migrations, seed scripts
- Depends on: Postgres database
- Used by: Application Logic layer

**Infrastructure/Config Layer:**
- Purpose: Build configuration, type definitions, environment setup
- Location: Root level and `next.config.ts`
- Contains: tsconfig.json, package.json, Biome linter config, PostCSS config

## Data Flow

### Primary Learning Flow (Planned)

1. User requests route in browser
2. Next.js App Router matches route to handler in `app/*/page.tsx` or `app/*/layout.tsx`
3. Server Component fetches content from database via persistence layer
4. Server Component renders UI with fetched data
5. Interactive Client Components hydrate for user interactions (flashcard review, quiz submission)
6. Event handlers call server actions or API routes to persist state changes
7. Page re-renders with updated data

### Planned Sub-flows

**Topic Browsing:** User → Route `app/topics/page.tsx` → Fetch all topics → Render topic list

**Flashcard Study:** User → Route `app/topics/[id]/flashcards/page.tsx` → Fetch flashcards for topic → Render study view → Submit review status → Save to DB

**Quiz Flow:** User → Route `app/quiz/[topicId]/page.tsx` → Fetch quiz questions → Render quiz → Submit answers → Score → Persist attempt

**Mock Exam:** User → Route `app/exams/page.tsx` → Generate question set → Render exam → Submit all answers → Score → Store attempt

**State Management:**
- Server state stored in Postgres, accessed via ORM
- Client state managed via React hooks for interactive components
- Form state handled via native HTML forms (no external state library planned yet)

## Key Abstractions

**Domain Entities (Planned):**
- Purpose: Represent core learning domain
- Examples: Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, FlashcardReview
- Pattern: Typed TypeScript interfaces, persisted via ORM

**Route Handlers:**
- Purpose: Map URLs to components and behavior
- Examples: `app/page.tsx` (home), `app/topics/page.tsx`, `app/topics/[id]/page.tsx`
- Pattern: App Router file conventions with `page.tsx` for pages and `layout.tsx` for shared wrappers

**Server Components:**
- Purpose: Fetch data server-side and avoid client-side waterfalls
- Pattern: Default React components in `app/` directory (no `'use client'` directive)
- Used for: Initial data fetching, database queries, server secrets

**Client Components:**
- Purpose: Add interactivity to otherwise static pages
- Pattern: Functions with `'use client'` directive at top
- Used for: Form submission, quiz interaction, flashcard flipping, real-time feedback

## Entry Points

**Application Entry:**
- Location: `app/layout.tsx`
- Triggers: Browser requests to `/` or any route
- Responsibilities: Sets up HTML root, loads fonts, applies global styles, provides layout wrapper to all routes

**Home Page:**
- Location: `app/page.tsx`
- Triggers: Browser requests to `/`
- Responsibilities: Currently placeholder; will become main navigation or dashboard

**Development Server:**
- Command: `pnpm dev` or `make dev`
- Runs: Next.js dev server on default port 3000

**Production Build:**
- Command: `pnpm build` or `make build`
- Runs: Next.js static/hybrid export compilation

**Verification:**
- Command: `make verify` or `./scripts/verify.sh`
- Runs: Biome lint/format checks, then `pnpm build` for type checking and build validation

## Architectural Constraints

- **Monolithic scope:** All code in single repository; no separate backend/frontend repos planned for V1
- **Single database:** Postgres will be the source of truth; no plans for eventual consistency or CQRS in V1
- **Content model:** Designed to be import-friendly (support future bulk imports) but import tooling not required in V1
- **Threading:** Node.js single-threaded event loop; no explicit worker threads planned
- **Global state:** None intended; all state either in database or React component hierarchy
- **Circular imports:** None observed in current minimal codebase; tsconfig `"module": "esnext"` with bundler resolution prevents them
- **Secrets handling:** Environment variables via `.env.local` (not committed); accessed via `process.env`

## Anti-Patterns

### Mixing UI and Domain Logic in Same File

**What happens:** Route components directly contain quiz scoring, validation, or data transformation logic

**Why it's wrong:** Makes logic untestable in isolation, couples domain logic to React lifecycles, reduces reusability across different UI contexts

**Do this instead:** Extract domain logic to pure functions in `lib/` — validators in `lib/validators/*.ts`, scoring in `lib/scoring/*.ts`, queries in `lib/db/*.ts`. Import and call from components.

### Implicit Route Structure Assumptions

**What happens:** Deep nesting of routes without clear boundaries (e.g., unclear whether `/quiz/[topicId]` is a topic quiz or something else)

**Why it's wrong:** Makes codebase hard to navigate, unclear where new routes should go, easy to create duplicate functionality

**Do this instead:** Design route hierarchy upfront in `docs/architecture.md`, document main routes in `STRUCTURE.md`, add inline comments in `app/` explaining the purpose of each route segment.

### Client-side Data Fetching in Server Component Era

**What happens:** Using `useEffect` to fetch data in client components instead of letting server components fetch server-side

**Why it's wrong:** Causes waterfall delays, duplicates data fetching logic, defeats benefit of React Server Components in Next.js 16+

**Do this instead:** Fetch data in server components by default; only use `useEffect` if data needs to refresh based on user action (and use server actions for that).

## Error Handling

**Strategy:** Explicit error boundaries and catch blocks; fail early with meaningful error messages.

**Patterns:**
- Server-side errors logged to console; suitable error returned to client (e.g., 500 status)
- Validation errors returned with details so user can correct input
- Database connection errors handled at persistence layer with retry logic (to be implemented)
- Client-side errors caught in Error Boundary component (to be implemented in Error Boundary layout segment)

## Cross-Cutting Concerns

**Logging:** Not yet implemented; planned to use `console.log` initially with consideration for structured logging as volume grows

**Validation:** Planned in `lib/validators/*.ts` using TypeScript runtime validation (via zod or similar) for API input and user-submitted quiz answers

**Authentication:** Not included in V1 scope; single shared access to app without user login

---

*Architecture analysis: 2026-07-02*
