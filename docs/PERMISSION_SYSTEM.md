# Permission System (RBAC + PBAC)

## Architecture Overview

The project uses a hybrid permission system:
- **RBAC** (Role-Based Access Control) - enforced at the route level
- **PBAC** (Permission-Based Access Control) - enforced at the component level

## Route-Based Access (RBAC)

Each role has a dedicated URL prefix and layout:

```
/admin/*    -> AdminLayout    (full dashboard, management tools)
/manager/*  -> ManagerLayout  (team and project management)
/mod/*      -> ModLayout      (content moderation, 3-pane layout)
```

Layouts are fully independent --" no shared parent layout shell.

## Permission-Based Access (PBAC)

```typescript
// Format: "resource.action"
"users.create"
"users.read"
"users.update"
"users.delete"
"users.manage"
```

## Roles and Permissions

```typescript
type UserRole = 'admin' | 'manager' | 'mod' | 'user' | 'viewer';

type PermissionResource =
  | 'users'
  | 'posts'
  | 'comments'
  | 'reports'
  | 'settings'
  | 'analytics'
  | 'dashboard';

type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage';

type Permission = `${PermissionResource}.${PermissionAction}`;
```

Default permissions per role are defined in [src/config/roles.ts](../src/config/roles.ts).

**Admin:** full access --" all `*.manage` permissions

**Manager:** `users.read`, `users.update`, `users.create`, `posts.manage`, `analytics.read`

**Moderator:** `posts.read`, `posts.update`, `posts.delete`, `comments.manage`, `reports.read`

**User:** `posts.read`, `posts.create`, `comments.create`, `comments.read`

## Implementation

### Route protection

```tsx
import { WithRole } from 'hoc';

<WithRole allowedRoles={['admin']}>
  <UsersPage />
</WithRole>

<WithRole allowedRoles={['admin', 'manager']}>
  <ReportsPage />
</WithRole>
```

### Component protection

```tsx
import { WithPermission } from 'hoc';

<WithPermission permission="users.delete" hideIfNoPermission>
  <DeleteButton />
</WithPermission>

<WithPermission action="create" resource="posts">
  <CreatePostButton />
</WithPermission>

<WithPermission
  permission="reports.read"
  fallback={<Alert>You need permission to view reports</Alert>}
>
  <ReportsTable />
</WithPermission>
```

### Programmatic checks

```tsx
import { usePermissions } from 'hooks/usePermissions';

function MyComponent() {
  const { hasRole, hasPermission, can, canCreate, canDelete, isAdmin } = usePermissions();

  if (hasRole(['admin', 'manager'])) { /* ... */ }
  if (hasPermission('users.create')) { /* ... */ }
  if (can('delete', 'posts')) { /* ... */ }
  if (canDelete('users')) { /* ... */ }

  return (
    <>
      {isAdmin() && <AdminPanel />}
      {canCreate('posts') && <CreateButton />}
    </>
  );
}
```

## Login Flow

1. User submits credentials on [Login.tsx](../src/pages/auth/Login.tsx)
2. Mock authentication runs in [mockAuth.ts](../src/services/mockAuth.ts)
3. Redux store updated via [authSlice.ts](../src/redux/slices/authSlice.ts)
4. Redirect based on role:
   - admin -> `/admin/dashboard`
   - manager -> `/manager/dashboard`
   - mod -> `/mod/dashboard`

## Mock Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | admin |
| manager@example.com | manager123 | manager |
| mod@example.com | mod123 | mod |

## Available Pages

**Admin** (`/admin/*`):
- `/admin/dashboard` - Analytics dashboard with ApexCharts
- `/admin/permission-demo` - Permission system testing

**Manager** (`/manager/*`):
- `/manager/dashboard` - Team performance overview
- `/manager/team` - Team member management table
- `/manager/analytics` - Project analytics with charts

**Moderator** (`/mod/*`):
- `/mod/dashboard` - Moderation stats and activity feed
- `/mod/posts` - Content review queue (approve/reject)

## Adding a New Role

1. Update `UserRole` type in [src/types/index.ts](../src/types/index.ts)
2. Add role config in [src/config/roles.ts](../src/config/roles.ts)
3. Create layout in `src/layout/` (copy from an existing role layout)
4. Add routes in [src/routes/RoleBasedRoutes.tsx](../src/routes/RoleBasedRoutes.tsx)
5. Add mock user in [src/services/mockAuth.ts](../src/services/mockAuth.ts)

## Adding a New Permission

1. Add the resource to `PermissionResource` in [src/types/index.ts](../src/types/index.ts)
2. Add permissions to relevant roles in [src/config/roles.ts](../src/config/roles.ts)
3. Use in components with `<WithPermission>` or `usePermissions()`

## Migration to Real API

1. Set `USE_MOCK = false` in [src/services/authService.ts](../src/services/authService.ts)
2. The API must return:

```typescript
{
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      permissions: Permission[];
    };
    token: string;
  }
}
```

3. Validate permissions server-side --" never trust frontend-only checks.

## Best Practices

Do:
- Use route-based guards (RBAC) for layout-level access
- Use permission-based guards (PBAC) for feature-level access
- Always validate permissions on the backend as well
- Cache permissions in Redux to avoid recalculation

Do not:
- Rely solely on frontend security
- Hardcode permission strings inside components
- Allow users to modify their own permissions from the UI

## Related Files

| File | Purpose |
|------|---------|
| [src/types/index.ts](../src/types/index.ts) | UserRole, Permission types |
| [src/config/roles.ts](../src/config/roles.ts) | Default permissions per role |
| [src/hoc/withRole.tsx](../src/hoc/withRole.tsx) | Role guard HOC |
| [src/hoc/withPermission.tsx](../src/hoc/withPermission.tsx) | Permission guard HOC |
| [src/hooks/usePermissions.ts](../src/hooks/usePermissions.ts) | Permission hook |
| [src/routes/RoleBasedRoutes.tsx](../src/routes/RoleBasedRoutes.tsx) | Route configuration |
| [src/services/mockAuth.ts](../src/services/mockAuth.ts) | Mock login data |
| [src/layout/AdminLayout/index.tsx](../src/layout/AdminLayout/index.tsx) | Admin shell |
| [src/layout/ManagerLayout/index.tsx](../src/layout/ManagerLayout/index.tsx) | Manager shell |
| [src/layout/ModLayout/index.tsx](../src/layout/ModLayout/index.tsx) | Moderator shell |
