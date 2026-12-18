# NGC Zoology

Website and academic portal of the Department of Zoology, Narsingdi Government College.

- **Specification:** NGC Zoology Specification v2.0
- **Planning documents:** [`docs/phase-0`](docs/phase-0/README.md)

## Repository layout

| Folder               | What it is                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| `apps/web`           | Next.js (App Router) website and portal: Tailwind CSS, next-intl (Bangla/English), next-themes |
| `apps/api`           | Express API: Zod validation, MongoDB, typed errors, `/api/v1/health`                           |
| `packages/ui`        | Design tokens (colours, type, spacing, motion) and shared components                           |
| `packages/contracts` | Shared Zod schemas and types: roles, content status, API error format, pagination              |
| `packages/config`    | Shared TypeScript, ESLint and Prettier configuration                                           |
| `docs`               | Planning documents, forms and decision records                                                 |

## Requirements

- Node.js 24 or newer
- pnpm 12 (`npm install -g pnpm`)

MongoDB is optional for now. Without `MONGODB_URI`, the API runs and its health check reports the database as `not_configured`.

## Getting started

```powershell
pnpm install
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
pnpm dev
```

- Website: http://localhost:3000 (redirects to `/bn` or `/en` based on your browser language)
- Style guide: http://localhost:3000/en/styleguide
- API health: http://localhost:4000/api/v1/health

## Commands

| Command       | What it does                                                       |
| ------------- | ------------------------------------------------------------------ |
| `pnpm dev`    | Runs the web app and API in development mode                       |
| `pnpm build`  | Builds every app and package                                       |
| `pnpm check`  | Lint, typecheck and tests for everything (the same checks CI runs) |
| `pnpm test`   | Tests only                                                         |
| `pnpm format` | Formats the code with Prettier                                     |

Run one package with a filter, for example `pnpm --filter @ngc/api test`.

## Conventions

- **API responses:** success is `{ data }` (lists add `meta: { nextCursor, limit }`); errors are `{ error: { code, message, issues?, requestId } }`. Codes and HTTP statuses are defined in `packages/contracts`.
- **Caching:** API responses are `no-store` unless a route opts in with `publicCache()`.
- **Languages:** every public page lives under `/bn/…` and `/en/…`. Interface text is in `apps/web/messages/{bn,en}.json`, and a test checks that both files have the same keys.
- **Design tokens:** use the semantic Tailwind classes (`bg-background`, `text-primary`, `rounded-card`, …), never raw hex colours.
- **Dependencies:** pnpm refuses package versions published less than a day ago, and runs install scripts only for packages approved in `pnpm-workspace.yaml` (`allowBuilds`).

## Status

Phase 1 (foundation) is in progress. Done so far: monorepo, shared config, design tokens, API skeleton with health check, bilingual web shell, style guide page and CI. Still to do in Phase 1: authentication (Better Auth), database collections and indexes, the full component library, and Lighthouse and accessibility checks in CI.
