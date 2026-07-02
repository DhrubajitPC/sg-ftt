# Coding Conventions

**Analysis Date:** 2026-07-02

## Naming Patterns

**Files:**
- Route files use lowercase: `app/page.tsx`, `app/layout.tsx`
- Component files use PascalCase for filenames when creating new components: `components/Button.tsx`, `components/Sidebar.tsx`
- Utility and library files use camelCase: `lib/utils.ts`, `lib/validators.ts`
- Configuration files use lowercase with hyphens or dots: `next.config.ts`, `.eslintrc`, `biome.json`

**Functions:**
- Use camelCase for function names: `getTopicContent()`, `calculateScore()`, `submitQuizAnswer()`
- Async functions follow the same convention: `fetchUserProgress()`, `saveAttempt()`
- React component functions use PascalCase: `RootLayout()`, `Home()`

**Variables:**
- Use camelCase for variables and constants: `geistSans`, `isLoading`, `userEmail`
- Avoid single-letter variables except in loop indices (`i`, `j`, `k`)
- Use descriptive names that indicate purpose: `className`, `metadata`, `children` (not `c`, `m`, `ch`)

**Types:**
- Use PascalCase for TypeScript type and interface names: `Metadata`, `NextConfig`, `ReactNode`
- Use `type` keyword for type aliases unless needing interface-specific features
- Readonly types use `Readonly<>` wrapper for prop object destructuring: `Readonly<{ children: React.ReactNode }>`

## Code Style

**Formatting:**
- Indentation: 2 spaces (enforced by Biome — configured in `biome.json` line 14-15)
- Line endings: LF (Biome default)
- Biome is the code-style source of truth — all formatting and lint rules are enforced via `biome check` and `biome format --write`

**Linting:**
- Tool: Biome 2.2.0 (`biome.json`)
- Key rules:
  - `recommended` ruleset enabled (line 20)
  - React domain rules: `recommended` (line 26)
  - Next.js domain rules: `recommended` (line 26)
  - `suspicious.noUnknownAtRules` disabled for unknown CSS at-rules (line 22)
- VCS-aware: Biome respects `.gitignore` and only checks staged/tracked files when enabled (`biome.json` lines 3-6)

**Format Command:**
```bash
pnpm biome format --write     # Auto-format all files
pnpm biome check .             # Check formatting and linting
```

## Import Organization

**Order:**
1. External packages: `import next`, `import react`, `import type`
2. Internal imports: from `@/` path aliases
3. Relative imports: from `./` or `../`

**Path Aliases:**
- `@/*` maps to repository root (configured in `tsconfig.json` line 22)
- Use path aliases for absolute imports across components and lib code
- Example: `import { Button } from "@/components/Button"` instead of `import { Button } from "../../components/Button"`

**Organize Imports:**
- Biome auto-organizes imports via the `assist.actions.source.organizeImports` action (enabled in `biome.json` line 33)
- Run `pnpm biome check --fix` to apply auto-fixes including import organization

## Error Handling

**Patterns:**
- Always throw or return errors explicitly — no silent failures
- Use try-catch blocks in async server functions and API route handlers
- Return error responses with appropriate HTTP status codes in API routes
- Log errors with context (affected operation, relevant IDs) — avoid generic messages

**Example (from planned architecture):**
```typescript
// In API routes or server actions, catch and respond with status
try {
  const result = await submitQuizAnswer(answerData);
  return { success: true, result };
} catch (error) {
  console.error("Failed to submit answer:", { userId, quizId, error });
  return { success: false, message: "Answer submission failed" };
}
```

## Logging

**Framework:** `console` (built-in JavaScript logging)

**Patterns:**
- Use `console.log()` for informational messages
- Use `console.error()` for error conditions
- Include context in log messages: operation name, relevant IDs, variable values
- In development, log state changes and data flow
- Example: `console.log("Score calculated:", { topicId, score, timestamp })`
- Avoid logging sensitive data (passwords, tokens, personal information)

## Comments

**When to Comment:**
- Explain *why* a solution exists, not *what* the code does — code structure should be self-evident
- Document non-obvious algorithms or domain logic (e.g., score calculation rules)
- Use comments to flag temporary workarounds: `// TODO: refactor when X is available`
- Document browser compatibility or performance trade-offs

**JSDoc/TSDoc:**
- Use JSDoc for exported functions and types
- Document function parameters, return types, and side effects
- Required for public API surfaces in `lib/`
- Optional but encouraged for complex utility functions

**Example:**
```typescript
/**
 * Calculates the final quiz score based on answers.
 * @param answers - Array of user quiz answers with timestamps
 * @returns Final score (0-100) with bonus points for speed
 */
export function calculateQuizScore(answers: QuizAnswer[]): number {
  // Implementation
}
```

## Function Design

**Size:**
- Keep functions focused on a single responsibility
- Aim for functions under 50 lines for most utilities
- Larger functions are acceptable for complex domain logic if well-structured

**Parameters:**
- Prefer object parameters for functions with 2+ parameters (destructure in signature)
- Use type annotations for all parameters
- Example: `function submit({ userId, quizId, answers }: SubmitQuizRequest) { ... }`

**Return Values:**
- Always annotate return types in TypeScript
- Use void only for functions with side effects (logging, mutations)
- Return objects instead of multiple values
- Example: `function fetchTopic(id: string): Promise<Topic | null>` not `function fetchTopic(id: string): Promise<[Topic | null, string | null]>`

## Module Design

**Exports:**
- Use named exports for functions and types (not default exports)
- Group related exports from a single module
- Example: `export function getTopicContent() { ... }` not `export default function() { ... }`

**Barrel Files:**
- Use index.ts barrel files to re-export from subdirectories
- Example: `lib/domain/index.ts` exports all domain logic
- Keep barrel files short — re-export, don't implement logic

**Conventions for Server vs Client:**
- Mark server-only files with `"use server"` directive (Next.js App Router)
- Mark client-only files with `"use client"` directive
- Keep server logic in `lib/` or API route handlers
- Keep UI components in `components/` and route handlers in `app/`

---

*Convention analysis: 2026-07-02*
