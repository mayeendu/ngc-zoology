# NGC Zoology

Website and academic portal of the Department of Zoology, Narsingdi Government College.

- **Specification:** NGC Zoology Specification v2.0
- **Planning documents:** [`docs/phase-0`](docs/phase-0/README.md)

## Repository layout

| Folder               | What it is                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| `apps/web`           | Next.js (App Router) website and portal: Tailwind CSS, next-intl (Bangla/English), next-themes |
| `apps/api`           | Express API: Better Auth sign-in, roles, audit log, MongoDB, Zod validation, typed errors      |
| `packages/ui`        | Design tokens (colours, type, spacing, motion) and shared components                           |
| `packages/contracts` | Shared Zod schemas and types: roles, content status, API error format, pagination              |
| `packages/config`    | Shared TypeScript, ESLint and Prettier configuration                                           |
| `docs`               | Planning documents, forms and decision records                                                 |

## Requirements

- Node.js 24 or newer
- pnpm 12 (`npm install -g pnpm`)

MongoDB is optional for the public pages. Without `MONGODB_URI`, the API runs but sign-in is unavailable.

## Getting started

```powershell
pnpm install
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
pnpm dev
```

- Website: http://localhost:3000 (redirects to `/bn` or `/en` based on your browser language)
- Style guide: http://localhost:3000/en/styleguide (admins only on the live site)
- API health: http://localhost:4000/api/v1/health

## Sign-in on your computer

1. In a separate terminal, start a local database. The first run downloads MongoDB; data stays in `apps/api/.data`.

   ```powershell
   pnpm --filter @ngc/api dev:db
   ```

2. In `apps/api/.env`, set `MONGODB_URI=mongodb://127.0.0.1:27018/?replicaSet=rs0` and an `AUTH_SECRET` (the file shows how to generate one), then restart `pnpm dev`.
3. Create the first admin. The command prints a one-time link for choosing the password. It refuses once an admin exists.

   ```powershell
   pnpm --filter @ngc/api create-admin --email you@example.com --name "Your Name"
   ```

No email provider is connected yet: in development, emails such as password resets appear in the API log, and in production they fail with an error.

## Commands

| Command       | What it does                                                       |
| ------------- | ------------------------------------------------------------------ |
| `pnpm dev`    | Runs the web app and API in development mode                       |
| `pnpm build`  | Builds every app and package                                       |
| `pnpm check`  | Lint, typecheck and tests for everything (the same checks CI runs) |
| `pnpm test`   | Tests only                                                         |
| `pnpm format` | Formats the code with Prettier                                     |

Run one package with a filter, for example `pnpm --filter @ngc/api test`.

## Accessibility and speed checks

CI runs these on every pull request. They test the production build in your installed Chrome, on port 3100. To run them yourself:

```powershell
$env:NEXT_PUBLIC_SITE_URL = "http://localhost:3100"; pnpm build
```

```powershell
pnpm test:e2e
```

```powershell
pnpm test:speed
```

- **`test:e2e`** checks each page with axe (WCAG 2.2 AA) in both languages, light and dark, on phone and desktop sizes. It also fails if a home page loads more than 150 KB of JavaScript, or if a page moves while its fonts load. Add new pages to `apps/web/e2e/accessibility.spec.ts`.
- **`test:speed`** runs Lighthouse. The performance score only warns, because it changes with how busy the computer is; the other limits fail the check. Reports are saved in `apps/web/.lighthouseci/reports`.
- **JavaScript size:** React and Next.js use about 132 KB of the 150 KB. In client components on public pages, use `buttonVariants` instead of `Button`, and load larger features only when they are opened.

## Conventions

- **Sign-in:** the browser calls `/api/v1/*` on the website, which forwards to the API (`API_URL`, read when the website is built), so the session cookie belongs to the website. Protect routes with `requireAuth(auth)` and `requireRole(...)`; visitors can never set their own `role` or `status`.
- **Database indexes:** add each collection to `apps/api/src/db/collections.ts` together with the feature that uses it.
- **API responses:** success is `{ data }` (lists add `meta: { nextCursor, limit }`); errors are `{ error: { code, message, issues?, requestId } }`. Codes and HTTP statuses are defined in `packages/contracts`.
- **Caching:** API responses are `no-store` unless a route opts in with `publicCache()`.
- **Languages:** every public page lives under `/bn/…` and `/en/…`. Interface text is in `apps/web/messages/{bn,en}.json`, and a test checks that both files have the same keys.
- **Design tokens:** use the semantic Tailwind classes (`bg-background`, `text-primary`, `rounded-card`, …), never raw hex colours.
- **Dependencies:** pnpm refuses package versions published less than a day ago, and runs install scripts only for packages approved in `pnpm-workspace.yaml` (`allowBuilds`).

## Status

Phase 1 (foundation) is in progress. Done so far: monorepo, shared config, design tokens, API skeleton with health check, bilingual web shell, style guide page, CI, sign-in with roles and approval status, password reset, first-admin command, audit log, mobile menu and the shared components. Accessibility and speed checks run in CI. Content cards, the routine grid and the portal navigation are built with their pages.
