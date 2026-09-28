# Ikasow — Property Portal (frontend)

React 18 + TypeScript + Vite, Tailwind 3, shadcn/ui and Redux Toolkit (RTK Query for all
API access). The public property portal and the admin back-office.

The backend is a separate git repo: `ikasow-backend` (NestJS + TypeORM + PostgreSQL +
Redis). This README only covers the frontend.

## Prerequisites

- Node.js 18+
- npm (the repo's lockfiles: `package-lock.json`, plus a `bun.lockb` and `pnpm-lock.yaml`
  that should not be regenerated — use npm)
- Docker (optional, see below)

## Setup

```bash
npm install
cp .env.example .env   # set VITE_API_BASE_URL, VITE_PUBLIC_AGENCY_IDENTIFIER
npm run dev
```

The dev server runs on **port 8080** (see `vite.config.ts`). There is **no dev proxy**:
the browser calls the API directly at `VITE_API_BASE_URL` (`.env.example`:
`http://localhost:3000/api` — the backend global prefix is `api`, so a value without
`/api` breaks every request).

`VITE_PUBLIC_AGENCY_IDENTIFIER` selects which agency's public portal the build serves.
Leave unset to derive it from the hostname's first label (`immomali.example.com` →
`immomali`); on localhost that falls back to `demo`. The tenant is resolved from the URL
path by the backend, never from a header.

## Scripts

| Task            | Command                  |
| --------------- | ------------------------ |
| dev server      | `npm run dev`            |
| build           | `npm run build` (vite only, no typecheck) |
| typecheck       | `npm run typecheck` (`tsc -b --noEmit`) |
| tests           | `npm test` (vitest, node env) |
| lint            | `npm run lint` (`eslint .`) |
| preview         | `npm run preview`        |

## Data layer

One data layer: **RTK Query**, one slice per resource in `src/store/api/*.ts`, each
registered in both the `reducer` map and the `middleware` concat list in `src/store/store.ts`.
Do not add a second data path. Auth is localStorage-only (`access_token` + `user`); the
wire field is `access_token` (snake_case) on both login and register; there is no token
refresh (a 401 clears storage and redirects, in `src/lib/baseQuery.ts`).

## Layout

```
src/
├── store/          # RTK Query slices + store wiring
├── contexts/       # AuthContext (the only auth provider)
├── pages/          # admin/* and public routes
├── lib/            # routes, permissions, documentFile helpers, publicAgency
├── hooks/          # useDebounce etc.
├── components/     # UI primitives (shadcn/ui) and shared views
```

## Docker

In Docker the frontend runs inside nginx, which proxies `/api/` to the backend container
(`backend:3000`). The Dockerfiles use `npm`.

## Testing notes

- `npm run typecheck` and `npm test` both run in a Node environment (no jsdom/RTL wired
  up yet). Vitest injects `.env`, so anything reading `import.meta.env` must read it with
  an `in` check rather than a destructuring default.
- The RBAC contract test (`src/lib/permissions.contract.test.ts`) parses the backend
  controllers: run it with the `ikasow-backend` checkout on disk or it is a no-op.
- `src/lib/routes.test.ts` reads `App.tsx` and fails if a registered route is missing
  from the route tables or vice versa.