// ==============================|| COMMON TYPES ||============================== //

// Định nghĩa các role trong hệ thống
export type UserRole = 'admin' | 'sponsor' | 'hr' | 'mod' | 'manager' | 'user' | 'viewer';

// Định nghĩa các permission actions
export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage' | 'moderate';

// Định nghĩa các resource/module
export type PermissionResource = 'users' | 'posts' | 'comments' | 'reports' | 'settings' | 'analytics' | 'dashboard';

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
  providerId?: string;
  organizationId?: string;
  createdAt?: string;
  updatedAt?: string;
  applicationCount?: number;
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

// ==============================|| SCHOLARSHIP TYPES ||============================== //

export interface Scholarship {
  id: string;
  name: string;
  description?: string;
  eligibilityCriteria?: string;
  provider?: string;
  providerId?: string | null;
  targetMajors?: string[];
  targetUniversities?: string[];
  minimumGpa?: number;
  minimumGpaScale?: number;
  level?: string;
  startDate?: string;
  isRecurring?: boolean;
  recurringType?: string;
  amount?: number;

  currency?: string;
  quantity?: number;
  applicationDeadline?: string;
  resultAnnouncementDate?: string;
  benefits?: string | string[];
  contactEmail?: string;
  contactPhone?: string;
  officialWebsite?: string;
  image?: string;
  categoryId?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  applicationCount?: number;
}

export interface ScholarshipMeta {
  total: number;
  per_page: number;
  current_page: number;
  total_pages: number;
  from: number;
  to: number;
}

export interface ScholarshipResponse<T> {
  data: T;
  meta?: ScholarshipMeta;
  message?: string;
  status?: string;
}

export interface ScholarshipRequirement {
  id: string;
  scholarshipId: string;
  name: string;
  title?: string; // API uses title
  description?: string;
  isRequired: boolean;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ScholarshipDocument {
  id: string;
  scholarshipId: string;
  documentName: string;
  documentType: string;
  isRequired: boolean;
  maxFileSizeMb?: number;
  sampleUrl?: string;
  fileTemplate?: string;
}

export const StudentScholarshipStatus = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  NEED_MODIFICATION: 'need_modification',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  AWARDED: 'awarded',
  CANCELLED: 'cancelled'
} as const;

export type StudentScholarshipStatus = (typeof StudentScholarshipStatus)[keyof typeof StudentScholarshipStatus];
