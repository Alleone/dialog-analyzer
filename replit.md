# Анализатор диалогов — Workspace

## Overview

Full-stack Russian-language web application for analyzing short workplace dialogues. Detects tension, evaluates constructiveness, and provides recommendations. Built as a production-friendly MVP with mock AI analyzer architecture ready to swap in local models.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS v4 + shadcn/ui + Wouter

## Architecture

```
artifacts/
  api-server/           # Express 5 API backend
    src/
      routes/           # auth.ts, analyses.ts, uploads.ts
      services/
        analyzer/
          base.ts       # AnalyzerService interface
          mock-service.ts  # Mock deterministic analyzer
          local-service.ts # Placeholder for local AI models
      lib/auth.ts       # JWT middleware + helpers
  dialog-analyzer/      # React Vite frontend (served at /)
    src/
      pages/            # Landing, Login, Register, Dashboard, NewAnalysis, AnalysisDetail, Profile
      contexts/         # AuthContext
      components/       # Layout, navigation
      lib/auth.ts       # Token management (localStorage)

lib/
  api-spec/openapi.yaml # OpenAPI contract (source of truth)
  api-client-react/     # Generated React Query hooks
  api-zod/              # Generated Zod validation schemas
  db/src/schema/        # Drizzle ORM tables
    users.ts
    analysis-sessions.ts
    analysis-results.ts
```

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/dialog-analyzer run dev` — run frontend locally

## Auth Flow

1. User registers or logs in → API returns JWT token
2. Frontend stores token in `localStorage("token")`
3. All API requests include `Authorization: Bearer <token>` header (via custom-fetch.ts)
4. Protected routes check for token in AuthContext — redirect to /login if missing
5. Logout removes token from localStorage, redirects to /

## Mock Analyzer

`ANALYZER_SERVICE=mock` (default) uses `MockAnalyzerService`:
- Detects tense/constructive/deescalating patterns in Russian text
- Returns deterministic results based on keyword matching
- tension_class: tense | neutral | deescalating
- constructiveness_score: 0-100

To switch to local AI models: set `ANALYZER_SERVICE=local` and implement `LocalInferenceService` in `artifacts/api-server/src/services/analyzer/local-service.ts`

## Environment Variables

See `.env.example` for all required variables. Key ones:
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — JWT signing secret
- `ANALYZER_SERVICE` — "mock" or "local"
- `UPLOADS_DIR` — directory for audio file uploads

## GitHub Readiness

- `.gitignore` — excludes .env, uploads/, node_modules/, generated files, Replit-specific files
- `.env.example` — placeholder variables, safe to publish
- `README.md` — full setup + architecture documentation

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
