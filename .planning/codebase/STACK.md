# Technology Stack

**Analysis Date:** 2026-07-02

## Languages

**Primary:**
- TypeScript 5.x - All application code and configuration
- JSX/TSX - React component syntax in `app/` and `components/`

**Secondary:**
- JavaScript - Build configuration files (`.mjs` format for ES modules)

## Runtime

**Environment:**
- Node.js 20.x+ (actual tested version: 22.19.0)
- pnpm 10.17.0 (package manager)

**Package Manager:**
- pnpm (version 10.17.0 tested, no specific constraint in package.json)
- Lockfile: `pnpm-lock.yaml` (lockfileVersion 9.0)

## Frameworks

**Core:**
- Next.js 16.2.10 - Full-stack React framework with App Router
  - React 19.2.4 - UI library
  - React DOM 19.2.4 - DOM rendering
  - React Compiler 1.0.0 - Babel plugin for optimizing React components (enabled via `next.config.ts`)

**Styling:**
- Tailwind CSS 4.3.2 - Utility-first CSS framework
- @tailwindcss/postcss 4.3.2 - PostCSS plugin for Tailwind v4
- PostCSS - CSS processing pipeline (config: `postcss.config.mjs`)

**Development & Build:**
- Biome 2.2.0 - Unified linter and code formatter (replaces ESLint + Prettier)
- TypeScript 5.9.3 - Type checking and transpilation

**Type Definitions:**
- @types/node 20.19.43 - Node.js type definitions
- @types/react 19.2.17 - React type definitions
- @types/react-dom 19.2.3 - React DOM type definitions

## Key Dependencies

**Critical (Direct):**
- next@16.2.10 - Web framework
- react@19.2.4 - UI library
- react-dom@19.2.4 - React rendering
- @tailwindcss/postcss@4 - Styling infrastructure
- typescript@^5 - Type system and compilation
- @biomejs/biome@2.2.0 - Code quality (linting + formatting)

**Planned (Documented but not yet added):**
- Prisma or Drizzle - ORM/database toolkit for Postgres persistence (see `docs/architecture.md`)
- Playwright - End-to-end testing framework (referenced in architecture)
- Database: PostgreSQL (planned in `docs/architecture.md`)

## Configuration

**Environment:**
- No `.env` file required yet (not present in repo)
- Configuration via `next.config.ts` (enables React Compiler)
- pnpm configuration: `pnpm-workspace.yaml` (ignores `sharp` and `unrs-resolver` as built dependencies)

**Build:**
- TypeScript config: `tsconfig.json`
  - Target: ES2017
  - Module resolution: `bundler` (for Next.js)
  - Path alias: `@/*` → `./*` (root-level imports)
  - Strict mode enabled
  - Isolated modules for faster compilation
- PostCSS config: `postcss.config.mjs`
- Biome config: `biome.json`
  - Formatter: 2-space indentation
  - Linter: recommended rules for React and Next.js domains
  - VCS integration enabled (git-aware)

## Platform Requirements

**Development:**
- Node.js 20.x or higher (tested with 22.19.0)
- pnpm 10.x
- macOS, Linux, or Windows (Biome and Tailwind provide platform-specific binaries)

**Production:**
- Next.js deployment target: any Node.js 20.x+ environment or edge runtime
- No explicit deployment target specified (Vercel is referenced in boilerplate template)

---

*Stack analysis: 2026-07-02*
