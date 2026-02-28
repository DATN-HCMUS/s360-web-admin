// ==============================|| COMMON TYPES ||============================== //

// Định nghĩa các role trong hệ thống
export type UserRole = 'admin' | 'mod' | 'manager' | 'user' | 'viewer';

// Định nghĩa các permission actions
export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage' | 'moderate';

// Định nghĩa các resource/module
export type PermissionResource = 
  | 'users' 
  | 'posts' 
  | 'comments' 
  | 'reports' 
  | 'settings' 
  | 'analytics'
  | 'dashboard';

// Permission format: "resource.action" (e.g., "users.create", "posts.delete")
export type Permission = `${PermissionResource}.${PermissionAction}`;

// User với permissions chi tiết
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions: Permission[]; // Permissions cụ thể của user
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Role configuration với permissions mặc định
export interface RoleConfig {
  role: UserRole;
  defaultPermissions: Permission[];
  routePrefix: string; // e.g., "/admin", "/mod", "/manager"
  displayName: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
