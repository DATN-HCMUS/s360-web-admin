# Project Structure

## Folder Structure

```
src/
+-- assets/              # Static assets (images, SCSS styles)
+-- components/          # Reusable UI components
|   +-- cards/           # MainCard, SubCard, income cards, skeletons
|   +-- charts/          # Dashboard chart cards (EarningCard, TotalGrowthBarChart, etc.)
|   +-- extended/        # AnimateButton, Avatar, Transitions, AppBar, Accordion
|   +-- third-party/     # SimpleBar
|   +-- ErrorBoundary.tsx
|   +-- Loadable.tsx
|   +-- Loader.tsx
|   +-- Logo.tsx
|   +-- DarkModeToggle.tsx
|   +-- Surface.tsx
+-- config/              # App-wide configuration
|   +-- constants.ts     # gridSpacing and other shared constants
|   +-- roles.ts         # Role definitions and default permissions
|   +-- ConfigContext.tsx # Theme/config React context
+-- hoc/                 # Higher Order Components
|   +-- withRole.tsx     # Role-based component guard
|   +-- withPermission.tsx # Permission-based component guard
|   +-- ProtectedRoute.tsx
|   +-- index.ts
+-- hooks/               # Custom React hooks
|   +-- useAuth.ts
|   +-- useConfig.ts
|   +-- useLocalStorage.ts
|   +-- useMenuCollapse.ts
|   +-- usePermissions.ts
|   +-- useScriptRef.ts
|   +-- useTranslation.ts
+-- i18n/                # Internationalization
|   +-- index.ts
|   +-- locales/         # en.json, vi.json
+-- layout/              # Role-specific layout shells
|   +-- AdminLayout/     # Full admin dashboard layout
|   +-- ManagerLayout/   # Manager layout
|   +-- ModLayout/       # Moderator 3-pane layout
|   +-- MinimalLayout/   # Auth pages layout
|   +-- Customization/   # Theme customization panel (hidden by default)
|   +-- NavigationScroll.tsx
+-- pages/               # Route-level page components
|   +-- admin/           # Dashboard, PermissionDemo
|   +-- auth/            # Login
|   +-- manager/         # Dashboard, Team, Analytics
|   +-- mod/             # Dashboard, Queue
+-- redux/               # Redux Toolkit state
|   +-- store.ts
|   +-- hooks.ts         # Typed useAppDispatch, useAppSelector
|   +-- slices/          # authSlice, uiSlice
+-- routes/              # React Router configuration
|   +-- index.tsx
|   +-- AuthenticationRoutes.tsx
|   +-- RoleBasedRoutes.tsx
|   +-- ErrorBoundary.tsx
+-- services/            # API layer
|   +-- api.ts           # Axios instance with interceptors
|   +-- authService.ts
|   +-- mockAuth.ts      # Mock credentials for development
|   +-- menu.ts          # SWR-based drawer state
|   +-- queryClient.ts
|   +-- userService.ts
+-- themes/              # MUI theme configuration
|   +-- index.tsx        # ThemeCustomization provider
|   +-- palette.tsx
|   +-- typography.tsx
|   +-- custom-shadows.tsx
|   +-- overrides/       # MUI component overrides
|   +-- style-presets/   # apple, default, glass, neo, prose
|   +-- theme/           # default.ts color tokens
+-- types/               # TypeScript definitions
+-- utils/               # Utility functions
|   +-- helpers.ts
|   +-- dateUtils.ts
|   +-- colorUtils.ts
|   +-- getImageUrl.ts
|   +-- notification.ts
|   +-- password-strength.ts
+-- validations/         # Zod schemas
|   +-- authSchema.ts
|   +-- userSchema.ts
|   +-- index.ts
+-- App.tsx
```

## Key Technologies

### State Management
- **Redux Toolkit**: Global state (auth, UI)
- **React Query**: Server state and API caching
- **SWR**: Lightweight key-based state (drawer open/close)

### Form & Validation
- **React Hook Form**: Form management
- **Zod**: Schema validation

### API
- **Axios**: HTTP client with auth interceptors
- **React Query**: Data fetching, caching, mutations

### Styling
- **MUI v7**: Component library with theme customization
- **Active theme preset**: `apple` (brand `#00A9A9`, secondary `#0A7EB9`, Inter font)
- **SCSS**: Global styles in `assets/scss/`

### i18n
- **react-i18next**: English and Vietnamese support

### Routing
- **React Router v7**: Navigation
- **HOCs**: `withRole`, `withPermission` for access control

## Usage Examples

### Protected Routes with Roles

```tsx
import { WithRole } from 'hoc';

<WithRole allowedRoles={['admin', 'mod']}>
  <AdminPage />
</WithRole>
```

### Authentication

```tsx
import { useAuth } from 'hooks/useAuth';

function LoginForm() {
  const { login, isLoginLoading } = useAuth();

  const handleSubmit = (data) => {
    login(data); // auto-redirects on success
  };
}
```

### API Calls with React Query

```tsx
import { useUsers, useCreateUser } from 'services/userService';

function UserList() {
  const { data, isLoading } = useUsers({ page: 1, limit: 10 });
  const createUser = useCreateUser();
}
```

### Form with Validation

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from 'validations';

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(loginSchema)
});
```

### Internationalization

```tsx
import { useTranslation } from 'hooks/useTranslation';

function Component() {
  const { t, changeLanguage } = useTranslation();

  return (
    <>
      <h1>{t('app.title')}</h1>
      <button onClick={() => changeLanguage('vi')}>Vietnamese</button>
    </>
  );
}
```

### Permission Checks

```tsx
import { usePermissions } from 'hooks/usePermissions';

function UserActions() {
  const { canEdit, canDelete, isAdmin } = usePermissions();

  return (
    <>
      {canEdit() && <EditButton />}
      {canDelete() && <DeleteButton />}
      {isAdmin() && <AdminPanel />}
    </>
  );
}
```

### Notifications

```tsx
import { notifySuccess, notifyError } from 'utils/notification';

try {
  notifySuccess('Saved successfully');
} catch {
  notifyError('Failed to save');
}
```

## Environment Variables

Copy `.env.example` to `.env`:

```
VITE_API_URL=http://localhost:3000/api
VITE_APP_BASE_NAME=/free
VITE_APP_TITLE=Berry Admin Dashboard
```

## Best Practices

- Use TypeScript for all new code
- Use React Query for server state; Redux only for global UI/auth state
- Use Zod for all form validation
- Use HOCs for route protection
- Never hardcode permissions inside components
