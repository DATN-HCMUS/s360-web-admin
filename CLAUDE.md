# s360-web-admin — CLAUDE.md

Multi-role admin SPA (HR recruiting/scholarship/onboarding admin UI) for the S360 platform, built on the Berry Material React template.

## Tech Stack

- **Framework:** React 19.2 (SPA, TypeScript 5.9, `allowJs` — mixed JS/TS)
- **Build tool:** Vite 7 (`@vitejs/plugin-react`, dev port 4000)
- **UI:** MUI v7 (`@mui/material` + `@mui/icons-material`) with Emotion; `@tabler/icons-react`
- **Routing:** React Router v7 (`createBrowserRouter`, data router)
- **Server state:** TanStack React Query v5 (`@tanstack/react-query`)
- **Global state:** Redux Toolkit (session/auth only) + Zustand (UI state)
- **Forms/validation:** react-hook-form + zod (`@hookform/resolvers`); yup also present
- **Other:** axios, i18next/react-i18next, ApexCharts, FullCalendar, TipTap editor, framer-motion, dompurify

## Setup

- **Package manager:** Yarn 4.10.3 (`packageManager` field + `.yarnrc.yml`). A `package-lock.json` also exists but Yarn is authoritative — prefer `yarn`.
- **Install:** `yarn install`
- **Env:** copy `.env.example` → `.env`. Keys actually read by app: `VITE_API_URL` (axios baseURL, e.g. `http://localhost:3000/api`), `VITE_APP_BASE_NAME` (router basename + Vite `base`), `VITE_APP_TITLE`. Vite dev-proxy also reads `VITE_API_BASE_URL` for `/api` → backend (default `http://localhost:3000`).
- **Backend API base URL:** set via `VITE_API_URL`; axios client reads it through `src/config/env`.

## Commands

| Task | Command |
|------|---------|
| Dev server (port 4000, auto-opens) | `yarn start` |
| Build (typecheck + bundle) | `yarn build` (`tsc && vite build`) |
| Preview production build | `yarn preview` |
| Typecheck only | `yarn type-check` (`tsc --noEmit`) |
| Lint | `yarn lint` / `yarn lint:fix` |
| MUI theme-token lint | `yarn lint:tokens` (custom `eslint-plugin-mui-theme-tokens`) |
| Format | `yarn prettier` |

No test runner is configured (README's CRA `yarn test`/`yarn eject` text is stale — ignore it).

## Architecture (feature-first; see `architecture.md` — authoritative)

- **Entry:** `src/index.tsx` → `src/App.tsx` wraps `ThemeCustomization` > `NavigationScroll` > `RouterProvider` + `GlobalNotification`.
- **Routing:** `src/routes/index.tsx` builds the router from `AuthenticationRoutes`, `RoleBasedRoutes`, with `ErrorBoundary` as `errorElement`. Root redirects by role via `getRoleDashboardRoute`.
- **Roles:** `admin`, `hr`, `manager`, `mod`, `sponsor` — each has its own layout shell in `src/layout/{Admin,HR,Manager,Mod,Sponsor}Layout/` and route tree under `src/routes/role/`.
- **Features:** `src/features/{admin,auth,hr,manager,mod}/`. Largest is `hr/` (candidates, jobs, interviews, onboarding, scholarships, sourcing, analytics, events, reviews, company, team, audit, dashboard).
- **Feature internal layers:** `api/` (raw HTTP + snake_case DTOs), `hooks/` (React Query keys/mutations), `model/mappers.ts` (DTO→camelCase domain), `validation/` (zod schemas), `components/`, `pages/`, sometimes `store/`, `constants/`, `utils/`.
- **Shared:** `src/shared/` — `api/` (`client.ts` axios w/ Bearer-token interceptor, `queryClient.ts`, `aiMatchingService.ts`), `access-control/`, `theme/`, `ui/` (Zustand stores), `hooks/`, `formatters/`, `config/`, `constants/`, `types/`, `utils/`.
- **State:** Redux (`src/app/store/`, slice `adminAuthSlice` — session identity/token/role only); Zustand (`src/shared/ui/stores` — layout/modal/notification UI state); React Query for server state.
- **Access control:** centralized in `src/shared/access-control/` — `rbac/roleConfig.ts`, `rbac/routeAccess.ts`, guards (`RoleGuard`, `PermissionGuard`, `OnboardingGuard`, `ProtectedRoute`), `hooks/useAccessControl`. See `docs/PERMISSION_SYSTEM.md`.
- **Theme:** `src/shared/theme` (`ThemeCustomization`). Do NOT use the legacy `src/themes` path.
- **API auth:** axios attaches `Bearer ${adminAuth.accessToken}` from Redux; response interceptor handles auth-endpoint errors + global notifications.

## Conventions

- **Naming:** camelCase/PascalCase for all internal code. snake_case allowed ONLY in raw DTO types under feature `api/`; map to camelCase via `model/mappers.ts` before use in UI.
- **Path aliases:** bare imports from `src/` (e.g. `import router from 'routes'`) via `baseUrl: "src"` + `vite-jsconfig-paths`. No `@/` prefix.
- **Imports:** prefer feature public exports (`index.ts`); avoid cross-feature private imports and `shared → features` direction. Allowed flow: `app → features → shared`.
- **Forms:** zod schema co-located in feature `validation/` + `zodResolver`.
- **Styling:** MUI `sx` prop + theme tokens (enforced by `lint:tokens`); SCSS via `sass` in `src/assets`.
- **File naming:** kebab/camel per existing siblings; keep components UI-focused, push data shaping to hooks/model.

## Gotchas

- `README.md` is leftover Create React App boilerplate and is INACCURATE (wrong port 3000, mentions Webpack/`yarn eject`/`yarn test`). Trust `architecture.md` and this file instead.
- `tsconfig.json` sets `noEmit: true` but `noImplicitAny: false` and `strictNullChecks: false` — `strict` is effectively relaxed.
- Build output dir is Vite default `dist/` (not CRA's `build/`).
- Two lockfiles present; use Yarn (v4) only.
- `git` shows this repo as a submodule of the parent `DATN` monorepo.

## Pointers

- `architecture.md` — authoritative architecture & dependency rules + verification baseline (`tsc --noEmit`, eslint must pass, no legacy-path imports).
- `docs/PROJECT_STRUCTURE.md` — full folder map.
- `docs/PERMISSION_SYSTEM.md` — RBAC/permission model.
- `docs/service-overview.md`, `docs/SETUP_COMPLETE.md` — service context & setup notes.
