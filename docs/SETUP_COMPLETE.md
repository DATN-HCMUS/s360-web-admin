# Setup Complete

## Installed Dependencies

### Core
- **Redux Toolkit** + React Redux - Global state management
- **Tanstack Query (React Query)** - Server state and API caching
- **React Hook Form** + **Zod** - Form management and validation
- **react-i18next** - Internationalization (EN, VI)
- **Axios** - HTTP client with interceptors
- **SWR** - Key-based state (used for drawer open/close)

## Current Folder Structure

```
src/
--"--"--"-- assets/          # Static assets (images, SCSS)
--"--"--"-- components/      # All reusable UI components
--"--   --"--"--"-- cards/       # MainCard, SubCard, income cards, skeletons
--"--   --"--"--"-- charts/      # Dashboard chart cards (ApexCharts wrappers)
--"--   --"--"--"-- extended/    # AnimateButton, Avatar, Transitions
--"--   --"--"--"-- third-party/ # SimpleBar
--"--   --""--"--"-- ErrorBoundary.tsx, Loadable.tsx, Loader.tsx, Logo.tsx
--"--"--"-- config/          # Constants, role definitions, ConfigContext
--"--"--"-- hoc/             # withRole, withPermission, ProtectedRoute
--"--"--"-- hooks/           # useAuth, useConfig, usePermissions, useTranslation, ...
--"--"--"-- i18n/            # Translation setup (en.json, vi.json)
--"--"--"-- layout/          # Role-specific layouts (Admin, Manager, Mod, Minimal)
--"--"--"-- pages/           # Route-level pages (admin/, auth/, manager/, mod/)
--"--"--"-- redux/           # Redux store, authSlice, uiSlice
--"--"--"-- routes/          # React Router config (RoleBasedRoutes, AuthRoutes)
--"--"--"-- services/        # api.ts, authService, mockAuth, userService, queryClient
--"--"--"-- themes/          # MUI theme (apple preset, palette, typography, overrides)
--"--"--"-- types/           # TypeScript interfaces and enums
--"--"--"-- utils/           # helpers, dateUtils, colorUtils, notification
--""--"--"-- validations/     # Zod schemas (authSchema, userSchema)
```

## Features

### State Management
- Redux Toolkit: auth state, UI state
- React Query: server state with auto-caching
- SWR: used in `services/menu.ts` for drawer state

### Authentication and Authorization
- Mock auth service with 3 test accounts (admin, manager, mod)
- Redux auth slice with token management
- HOCs: `withRole`, `withPermission` for access guards
- Hooks: `useAuth()`, `usePermissions()`

### API Layer
- Axios instance with automatic token injection
- Request/response interceptors
- Auto logout on 401
- React Query hooks for CRUD operations

### Form and Validation
- React Hook Form
- Zod schemas: login, register, user
- TypeScript-inferred types from schemas

### Internationalization
- EN and VI locale files
- `useTranslation()` hook with language persistence

### Error Handling
- Class-based `ErrorBoundary` in `components/ErrorBoundary.tsx`
- Function-based route error page in `routes/ErrorBoundary.tsx`
- `notifySuccess`, `notifyError` utilities

### Theme
- Active preset: `apple`
- Brand color: `#00A9A9` (teal)
- Secondary color: `#0A7EB9` (steel blue)
- Font: Inter
- Border radius: 12px
- No gradients, no settings FAB visible to users

## Usage Examples

### Protected route
```tsx
import { WithRole } from 'hoc';

<WithRole allowedRoles={['admin', 'mod']}>
  <AdminPage />
</WithRole>
```

### Authentication
```tsx
import { useAuth } from 'hooks/useAuth';

const { login, logout, isLoginLoading } = useAuth();
```

### API with React Query
```tsx
import { useUsers, useCreateUser } from 'services/userService';

const { data, isLoading } = useUsers({ page: 1, limit: 10 });
const createUser = useCreateUser();
```

### Form with validation
```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from 'validations';

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(loginSchema)
});
```

## Environment Variables

Copy `.env.example` to `.env`:

```
VITE_API_URL=http://localhost:3000/api
VITE_APP_BASE_NAME=/free
```

## Access URLs

After running `npx vite`:
- Login: http://localhost:5173/auth/login
- Admin: http://localhost:5173/admin
- Manager: http://localhost:5173/manager
- Moderator: http://localhost:5173/mod

## Switching to Real API

Set `USE_MOCK = false` in `src/services/authService.ts` and point `VITE_API_URL` to your backend.
The API must return a user object with a `permissions` array. See [PERMISSION_SYSTEM.md](PERMISSION_SYSTEM.md) for the expected shape.

## Potential Future Additions

- WebSocket for real-time features
- Jest + React Testing Library
- Storybook for component documentation
- CI/CD via GitHub Actions

