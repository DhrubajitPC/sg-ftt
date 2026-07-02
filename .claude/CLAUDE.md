<!-- GSD:project-start source:PROJECT.md -->

## Project

**SG-FTT**

SG-FTT is a web application that helps learners prepare for the Singapore Final Theory Test (FTT). It centers on **topic-wise learning** — studying flashcards within a topic and testing that knowledge with short per-topic quizzes — and adds a **full-length mock exam** and a **mistake-review** flow. The question and flashcard content is authored from the official Singapore Traffic Police FTT material plus a set of past exam questions.

**Core Value:** Topic-wise learning and quizzes: a learner can pick a topic, study its flashcards, and immediately test themselves — quickly seeing what they know and where they're weak. If everything else fails, this loop must work.

### Constraints

- **Tech stack**: Next.js 16 App Router + React 19 monolith — established; keep V1 in one repository.
- **Persistence**: Postgres via Prisma or Drizzle (ORM choice open) — single source of truth; no CQRS/eventual-consistency in V1.
- **Architecture**: Keep domain logic (scoring, selection, validation) in `lib/`, out of route components; explicit domain boundaries.
- **Verification**: `make verify` is the single quality gate; extend it (never bypass) as tests are added.
- **Content model**: Keep import-friendly for future bulk content, but no import tooling required in V1.
- **Framework**: Read `node_modules/next/dist/docs/` before writing Next.js code (breaking-change warning in `AGENTS.md`).

<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->

## Technology Stack

## Languages

- TypeScript 5.x - All application code and configuration
- JSX/TSX - React component syntax in `app/` and `components/`
- JavaScript - Build configuration files (`.mjs` format for ES modules)

## Runtime

- Node.js 20.x+ (actual tested version: 22.19.0)
- pnpm 10.17.0 (package manager)
- pnpm (version 10.17.0 tested, no specific constraint in package.json)
- Lockfile: `pnpm-lock.yaml` (lockfileVersion 9.0)

## Frameworks

- Next.js 16.2.10 - Full-stack React framework with App Router
- Tailwind CSS 4.3.2 - Utility-first CSS framework
- @tailwindcss/postcss 4.3.2 - PostCSS plugin for Tailwind v4
- PostCSS - CSS processing pipeline (config: `postcss.config.mjs`)
- Biome 2.2.0 - Unified linter and code formatter (replaces ESLint + Prettier)
- TypeScript 5.9.3 - Type checking and transpilation
- @types/node 20.19.43 - Node.js type definitions
- @types/react 19.2.17 - React type definitions
- @types/react-dom 19.2.3 - React DOM type definitions

## Key Dependencies

- next@16.2.10 - Web framework
- react@19.2.4 - UI library
- react-dom@19.2.4 - React rendering
- @tailwindcss/postcss@4 - Styling infrastructure
- typescript@^5 - Type system and compilation
- @biomejs/biome@2.2.0 - Code quality (linting + formatting)
- Prisma or Drizzle - ORM/database toolkit for Postgres persistence (see `docs/architecture.md`)
- Playwright - End-to-end testing framework (referenced in architecture)
- Database: PostgreSQL (planned in `docs/architecture.md`)

## Configuration

- No `.env` file required yet (not present in repo)
- Configuration via `next.config.ts` (enables React Compiler)
- pnpm configuration: `pnpm-workspace.yaml` (ignores `sharp` and `unrs-resolver` as built dependencies)
- TypeScript config: `tsconfig.json`
- PostCSS config: `postcss.config.mjs`
- Biome config: `biome.json`

## Platform Requirements

- Node.js 20.x or higher (tested with 22.19.0)
- pnpm 10.x
- macOS, Linux, or Windows (Biome and Tailwind provide platform-specific binaries)
- Next.js deployment target: any Node.js 20.x+ environment or edge runtime
- No explicit deployment target specified (Vercel is referenced in boilerplate template)

<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

## Naming Patterns

- Route files use lowercase: `app/page.tsx`, `app/layout.tsx`
- Component files use PascalCase for filenames when creating new components: `components/Button.tsx`, `components/Sidebar.tsx`
- Utility and library files use camelCase: `lib/utils.ts`, `lib/validators.ts`
- Configuration files use lowercase with hyphens or dots: `next.config.ts`, `.eslintrc`, `biome.json`
- Use camelCase for function names: `getTopicContent()`, `calculateScore()`, `submitQuizAnswer()`
- Async functions follow the same convention: `fetchUserProgress()`, `saveAttempt()`
- React component functions use PascalCase: `RootLayout()`, `Home()`
- Use camelCase for variables and constants: `geistSans`, `isLoading`, `userEmail`
- Avoid single-letter variables except in loop indices (`i`, `j`, `k`)
- Use descriptive names that indicate purpose: `className`, `metadata`, `children` (not `c`, `m`, `ch`)
- Use PascalCase for TypeScript type and interface names: `Metadata`, `NextConfig`, `ReactNode`
- Use `type` keyword for type aliases unless needing interface-specific features
- Readonly types use `Readonly<>` wrapper for prop object destructuring: `Readonly<{ children: React.ReactNode }>`

## Code Style

- Indentation: 2 spaces (enforced by Biome — configured in `biome.json` line 14-15)
- Line endings: LF (Biome default)
- Biome is the code-style source of truth — all formatting and lint rules are enforced via `biome check` and `biome format --write`
- Tool: Biome 2.2.0 (`biome.json`)
- Key rules:
- VCS-aware: Biome respects `.gitignore` and only checks staged/tracked files when enabled (`biome.json` lines 3-6)

## Import Organization

- `@/*` maps to repository root (configured in `tsconfig.json` line 22)
- Use path aliases for absolute imports across components and lib code
- Example: `import { Button } from "@/components/Button"` instead of `import { Button } from "../../components/Button"`
- Biome auto-organizes imports via the `assist.actions.source.organizeImports` action (enabled in `biome.json` line 33)
- Run `pnpm biome check --fix` to apply auto-fixes including import organization

## Error Handling

- Always throw or return errors explicitly — no silent failures
- Use try-catch blocks in async server functions and API route handlers
- Return error responses with appropriate HTTP status codes in API routes
- Log errors with context (affected operation, relevant IDs) — avoid generic messages

## Logging

- Use `console.log()` for informational messages
- Use `console.error()` for error conditions
- Include context in log messages: operation name, relevant IDs, variable values
- In development, log state changes and data flow
- Example: `console.log("Score calculated:", { topicId, score, timestamp })`
- Avoid logging sensitive data (passwords, tokens, personal information)

## Comments

- Explain *why* a solution exists, not *what* the code does — code structure should be self-evident
- Document non-obvious algorithms or domain logic (e.g., score calculation rules)
- Use comments to flag temporary workarounds: `// TODO: refactor when X is available`
- Document browser compatibility or performance trade-offs
- Use JSDoc for exported functions and types
- Document function parameters, return types, and side effects
- Required for public API surfaces in `lib/`
- Optional but encouraged for complex utility functions

## Function Design

- Keep functions focused on a single responsibility
- Aim for functions under 50 lines for most utilities
- Larger functions are acceptable for complex domain logic if well-structured
- Prefer object parameters for functions with 2+ parameters (destructure in signature)
- Use type annotations for all parameters
- Example: `function submit({ userId, quizId, answers }: SubmitQuizRequest) { ... }`
- Always annotate return types in TypeScript
- Use void only for functions with side effects (logging, mutations)
- Return objects instead of multiple values
- Example: `function fetchTopic(id: string): Promise<Topic | null>` not `function fetchTopic(id: string): Promise<[Topic | null, string | null]>`

## Module Design

- Use named exports for functions and types (not default exports)
- Group related exports from a single module
- Example: `export function getTopicContent() { ... }` not `export default function() { ... }`
- Use index.ts barrel files to re-export from subdirectories
- Example: `lib/domain/index.ts` exports all domain logic
- Keep barrel files short — re-export, don't implement logic
- Mark server-only files with `"use server"` directive (Next.js App Router)
- Mark client-only files with `"use client"` directive
- Keep server logic in `lib/` or API route handlers
- Keep UI components in `components/` and route handlers in `app/`

<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

## System Overview

```text

```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Root Layout | App shell, font setup, metadata, global styles | `app/layout.tsx` |
| Home Page | Landing page — currently placeholder | `app/page.tsx` |
| Global Styles | Tailwind CSS configuration and theme variables | `app/globals.css` |

## Pattern Overview

- Single Next.js repository combining frontend and backend
- TypeScript with strict mode enabled
- Server-side rendering and React Server Components by default
- Client-side interactivity via React 19 with Experimental React Compiler enabled
- Tailwind CSS 4 for styling with PostCSS integration
- Biome for formatting/linting with Next.js and React recommended rules
- Deterministic verification via `make verify` contract

## Layers

- Purpose: React Server Components and Client Components rendering UI
- Location: `app/` directory with Next.js App Router file conventions
- Contains: Route definitions, layout wrappers, page components
- Depends on: Application Logic layer (when built), external APIs
- Used by: Browser clients
- Purpose: Domain-specific business logic, data validation, orchestration
- Location: `lib/` directory (structure TBD during implementation)
- Contains: Validator functions, scoring logic, content selection helpers, utility functions
- Depends on: Persistence layer, external services
- Used by: Route handlers, server components
- Purpose: Database access and data modeling
- Location: TBD (likely `lib/db/` or root-level Prisma/Drizzle config)
- Contains: ORM models, migrations, seed scripts
- Depends on: Postgres database
- Used by: Application Logic layer
- Purpose: Build configuration, type definitions, environment setup
- Location: Root level and `next.config.ts`
- Contains: tsconfig.json, package.json, Biome linter config, PostCSS config

## Data Flow

### Primary Learning Flow (Planned)

### Planned Sub-flows

- Server state stored in Postgres, accessed via ORM
- Client state managed via React hooks for interactive components
- Form state handled via native HTML forms (no external state library planned yet)

## Key Abstractions

- Purpose: Represent core learning domain
- Examples: Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, FlashcardReview
- Pattern: Typed TypeScript interfaces, persisted via ORM
- Purpose: Map URLs to components and behavior
- Examples: `app/page.tsx` (home), `app/topics/page.tsx`, `app/topics/[id]/page.tsx`
- Pattern: App Router file conventions with `page.tsx` for pages and `layout.tsx` for shared wrappers
- Purpose: Fetch data server-side and avoid client-side waterfalls
- Pattern: Default React components in `app/` directory (no `'use client'` directive)
- Used for: Initial data fetching, database queries, server secrets
- Purpose: Add interactivity to otherwise static pages
- Pattern: Functions with `'use client'` directive at top
- Used for: Form submission, quiz interaction, flashcard flipping, real-time feedback

## Entry Points

- Location: `app/layout.tsx`
- Triggers: Browser requests to `/` or any route
- Responsibilities: Sets up HTML root, loads fonts, applies global styles, provides layout wrapper to all routes
- Location: `app/page.tsx`
- Triggers: Browser requests to `/`
- Responsibilities: Currently placeholder; will become main navigation or dashboard
- Command: `pnpm dev` or `make dev`
- Runs: Next.js dev server on default port 3000
- Command: `pnpm build` or `make build`
- Runs: Next.js static/hybrid export compilation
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

### Implicit Route Structure Assumptions

### Client-side Data Fetching in Server Component Era

## Error Handling

- Server-side errors logged to console; suitable error returned to client (e.g., 500 status)
- Validation errors returned with details so user can correct input
- Database connection errors handled at persistence layer with retry logic (to be implemented)
- Client-side errors caught in Error Boundary component (to be implemented in Error Boundary layout segment)

## Cross-Cutting Concerns

<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:

- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
