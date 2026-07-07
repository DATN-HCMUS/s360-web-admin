# S360 Web Admin Architecture

## 1) Current Architecture (Feature-First)

The codebase is organized by feature/domain, with shared platform modules for cross-cutting concerns.

Top-level layout in `src/`:

- `app/`: app-level runtime wiring (Redux store setup).
- `features/`: domain features (auth, hr, admin, manager, mod).
- `shared/`: reusable platform modules (api, access-control, config, constants, hooks, theme, types, ui stores/components).
- `components/`: shared UI widgets used across multiple features.
- `layout/`: role/layout shells and customization panels.
- `routes/`: route trees and route-level error boundary.
- `utils/`: framework-agnostic helpers.

This is now aligned with feature-first migration goals: no legacy `services/`, `pages/`, `redux/`, `types/` roots remain in active usage.

## 2) Dependency Direction

Allowed direction:

- `app -> features -> shared`
- `layout/routes/components -> features/shared` (composition layer)
- `features -> shared`

Avoid:

- `shared -> features`
- cross-feature private imports where a feature public API exists
- direct backend DTO leakage into UI components

## 3) State Management

### Redux (`src/app/store`)
Use only for global business/session state:

- `adminAuth` session identity/token/role.

### Zustand (`src/shared/ui/stores`)
Use for UI interaction state:

- `layoutStore` (drawer/open-close)
- `modalStore` (modal lifecycle/content)
- `notificationStore` (global toasts/snackbars)

### React Query (`src/shared/api/queryClient.ts` + feature hooks)
Use for server state caching and mutation flows.

## 4) API Layering

- `shared/api/client.ts`: axios client + interceptors.
- Feature `api/` files: raw HTTP and DTO contracts.
- Feature `hooks/` files: React Query orchestration (keys, stale/invalidate, mutation side effects).
- Feature `model/mappers.ts`: raw DTO -> UI/domain model mapping.

## 5) Naming Conventions (Critical)

### Internal frontend code
Use camelCase / PascalCase:

- variables, function names, object keys used internally
- TypeScript interfaces/types in model layer
- utility filenames in `src/utils` (e.g. `passwordStrength.ts`)

### Backend raw DTO contracts
Snake_case is allowed only at API boundary:

- fields like `created_at`, `per_page`, `min_g_p_a` should exist in raw DTO types in `api/`.
- map them to camelCase before usage in page/component layer.

Rule of thumb:

- UI/components/hooks/model (internal) = camelCase
- raw transport payload (external) = keep backend naming, then map

## 6) Access Control

`src/shared/access-control` contains:

- `rbac/roleConfig.ts` and route access config
- guards (`RoleGuard`, `PermissionGuard`, `OnboardingGuard`)
- permission hooks and types

Role/permission logic should remain centralized here.

## 7) Theme System

Theme module is in:

- `src/shared/theme`

App root uses this module directly (`ThemeCustomization`) and no longer depends on legacy `src/themes` path.

## 8) Validation and Forms

- Validation schemas are co-located in feature `validation/` folders.
- Forms use `zodResolver` with feature schema.
- Avoid global validation barrels for feature-specific rules.

## 9) Practical Guardrails

- Prefer feature public exports (`index.ts`) when available.
- Keep components UI-focused; push heavy data shaping to model/hooks.
- Keep naming consistent with section 5.
- Add new cross-cutting utilities under `shared/*` first, not new legacy roots.

## 10) Verification Baseline

A change is considered architecturally healthy when:

- `npx tsc --noEmit` passes.
- `npx eslint "src/**/*.{ts,tsx}" --quiet` passes.
- no legacy-path imports are introduced.
- UI state does not regress into Redux slices.
