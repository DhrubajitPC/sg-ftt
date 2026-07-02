# External Integrations

**Analysis Date:** 2026-07-02

## APIs & External Services

**Current State:**
- No external APIs integrated yet
- Application is scaffolded and self-contained

**Planned (per documentation):**
- Content management/import pipeline for flashcard and question data (import-friendly model planned in V1, but no import tooling required yet)

## Data Storage

**Databases:**
- PostgreSQL (planned in V1 - referenced in `docs/architecture.md` line 12)
  - ORM/client: Prisma or Drizzle (decision pending - both listed as options)
  - Not yet integrated in codebase

**File Storage:**
- Local filesystem only (no CDN or S3 integration planned for V1)
- Static assets: `public/` directory (Next.js default)

**Caching:**
- None explicitly configured
- Next.js built-in caching for static generation and ISR available if needed

## Authentication & Identity

**Auth Provider:**
- Not required for V1 (not mentioned in product scope)
- No authentication system implemented

**Planned:**
- No auth integrations specified for initial release

## Monitoring & Observability

**Error Tracking:**
- Not integrated (no mention in current codebase)

**Logs:**
- Console/stdout logging only (standard for Node.js/Next.js development)
- No external log aggregation configured

## CI/CD & Deployment

**Hosting:**
- Not yet configured
- Vercel mentioned in boilerplate template (`app/page.tsx`) but not committed to as deployment target

**CI Pipeline:**
- Not configured
- No `.github/workflows/` directory present
- Verification handled locally via `make verify` command

**Build & Deployment Scripts:**
```bash
make dev       # pnpm dev - Start development server
make build     # pnpm build - Production build
make start     # pnpm start - Run production server
make lint      # pnpm biome check . - Format/lint checks
make verify    # ./scripts/verify.sh - Full verification gate
```

## Environment Configuration

**Required env vars:**
- None currently (no `.env` file in use)

**Planned (for V1):**
- Database connection string (when PostgreSQL/Prisma/Drizzle added)
- Possibly API keys if external services are integrated

**Secrets location:**
- Not configured yet
- Should follow Next.js conventions: `.env.local` (git-ignored) for development, environment variables for production

## Webhooks & Callbacks

**Incoming:**
- None configured (no external services calling this app)

**Outgoing:**
- None configured (no external service triggers from this app)

## Import & Content Pipeline

**Planned for V1:**
- Content model supports future import of additional flashcards and questions
- Import tooling: explicitly NOT required for first version (`docs/product.md` line 48)
- Schema design should be import-friendly even without import UI/tools

**Content import mechanism:**
- Database seed or migration scripts (not yet implemented)
- Manual SQL or ORM-based seeding for starter dataset

## Third-Party Dependencies Summary

**No external service SDKs currently installed:**
- Stripe (payments): Not in scope for V1 - explicitly out of scope
- Supabase/Firebase: Not integrated
- AWS/Azure/GCP: Not integrated
- Auth providers (Auth0, Okta): Not required for V1
- Analytics: Not integrated

---

*Integration audit: 2026-07-02*
