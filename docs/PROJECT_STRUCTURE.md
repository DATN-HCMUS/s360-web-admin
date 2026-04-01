# Project Structure

## Source of Truth

- This document follows the architecture rules in `architecture.md`.
- If there is a conflict, `architecture.md` is the authoritative reference.

## Current Folder Structure

```text
src/
|-- app/                        # App runtime wiring (Redux store)
|   |-- store/
|
|-- assets/                     # Static assets (images, scss)
|
|-- components/                 # Shared UI widgets used across features
|   |-- cards/
|   |-- charts/
|   |-- extended/
|   |-- third-party/
|
|-- features/                   # Feature-first domain modules
|   |-- auth/
|   |   |-- accept-invite/
|   |   |-- api/
|   |   |-- hooks/
|   |   |-- login/
|   |   |-- model/
|   |   |-- register/
|   |
|   |-- admin/
|   |   |-- companies/
|   |   |-- dashboard/
|   |   |-- master-data/
|   |   |-- permission-demo/
|   |   |-- users/
|   |
|   |-- hr/
|   |   |-- candidates/
|   |   |-- company/
|   |   |-- dashboard/
|   |   |-- events/
|   |   |-- interviews/
|   |   |-- jobs/
|   |   |-- onboarding/
|   |   |-- reviews/
|   |   |-- scholarships/
|   |   |-- team/
|   |
|   |-- manager/
|   |   |-- analytics/
|   |   |-- dashboard/
|   |   |-- team/
|   |
|   |-- mod/
|       |-- dashboard/
|       |-- queue/
|
|-- i18n/                       # I18n setup + locale files
|   |-- locales/
|
|-- layout/                     # Role/layout shells
|   |-- AdminLayout/
|   |-- HRLayout/
|   |-- ManagerLayout/
|   |-- MinimalLayout/
|   |-- ModLayout/
|
|-- routes/                     # Route trees + route-level error boundary
|
|-- shared/                     # Cross-cutting modules
|   |-- access-control/
|   |-- api/
|   |-- config/
|   |-- constants/
|   |-- hooks/
|   |-- theme/
|   |-- types/
|   |-- ui/
|
|-- utils/                      # Framework-agnostic helpers
|
|-- App.tsx
|-- index.tsx
```

## Feature Module Convention

Each feature module should follow this shape when relevant:

```text
features/<domain>/<module>/
|-- api/            # raw HTTP calls + transport DTOs
|-- hooks/          # React Query orchestration
|-- model/          # feature types, mappers, query keys
|-- components/     # feature-scoped UI blocks
|-- pages/          # route-level page containers
|-- validation/     # zod schemas co-located by feature
|-- store/          # UI-only local store (e.g., Zustand) when needed
|-- utils/          # feature-local helpers
|-- index.ts        # public export surface
```

Notes:

- Not every module must include every folder.
- Prefer importing from `index.ts` (public API) when available.
- Avoid importing deeply into another feature's private internals.

## Dependency Direction

- Allowed:
  - `app -> features -> shared`
  - `layout/routes/components -> features/shared`
- Avoid:
  - `shared -> features`
  - cross-feature private imports when public exports exist

## State Ownership

- Redux (`src/app/store`): business/session-global state.
- React Query: server state.
- Zustand (`src/shared/ui` or feature-local store): UI interaction state.

## Naming Rules

- Internal frontend code: `camelCase` / `PascalCase`.
- Snake case is allowed only at API boundary DTOs and mapped before UI usage.

## Validation Rules

- Keep schemas in feature-local `validation/` folders.
- Avoid global validation roots for feature-specific rules.

## Legacy Paths (Do Not Reintroduce)

The following roots are considered legacy and should not be used for new code:

- `src/pages`
- `src/services`
- `src/redux`
- `src/themes` (use `src/shared/theme`)
- `src/validations`

## Validation Checklist

- TypeScript check passes.
- ESLint check passes.
- No new legacy-root imports.
- New feature code exposes a clear public API (`index.ts`) when appropriate.