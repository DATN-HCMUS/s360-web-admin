// ==============================|| COMMON TYPES ||============================== //

// Định nghĩa các role trong hệ thống
export type UserRole = 'admin' | 'hr' | 'mod' | 'manager' | 'user' | 'viewer';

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

// ==============================|| JOB TYPES ||============================== //

export type JobStatus = 'active' | 'pending' | 'expired' | 'draft';

export interface Job {
  id: string;
  title: string;
  company?: string;
  category: string;
  subCategory: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency?: string;
  deadline: string;
  status: JobStatus;
  views: number;
  applicants: number;
  description?: string;
  requirements?: string;
  benefits?: string;
  companyId?: string;
  salary?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Real API list item from GET /admin/hr/jobs
export interface JobListItem {
  id: string;
  title: string;
  company: JobCompanyDetail;
  jobType: string;
  location: JobLocationDetail;
  salary: JobSalaryDetail;
  jobIndustry: { id: string; name: string } | null;
  jobFunction: { id: string; name: string } | null;
  jobExperienceLevel: { id: string; name: string } | null;
  skills: JobSkill[];
  applyCount: number;
  deadline: string;
  isActive: boolean;
  createdAt: string;
}

// Detailed Job response from GET /admin/hr/jobs/:id
export interface JobCompanyDetail {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  websiteUrl: string;
  isVerified: boolean;
  employeeCount: string;
  followerCount: number;
  jobIndustry: string;
}

export interface JobLocationDetail {
  province: { id: string; name: string };
  ward?: { id: string; name: string };
  address: string;
}

export interface JobSalaryDetail {
  min: number;
  max: number;
  currency: { id: string; code: string; symbol: string };
}

export interface JobSkill {
  id: string;
  name: string;
}

export interface JobDetail {
  id: string;
  title: string;
  description: string;
  requirements: string;
  benefits: string;
  company: JobCompanyDetail;
  jobType: string;
  location: JobLocationDetail;
  salary: JobSalaryDetail;
  jobIndustry: { id: string; name: string } | null;
  jobFunction: { id: string; name: string } | null;
  jobExperienceLevel: { id: string; name: string } | null;
  skills: JobSkill[];
  applicationMethod: string;
  applicationUrl?: string;
  applicationEmail?: string;
  applyCount: number;
  deadline: string;
  isActive: boolean;
  isApplied?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JobFilterParams extends PaginationParams {
  search?: string;
  status?: JobStatus | 'all';
  category?: string;
  location?: string;
}

export interface JobStatusCounts {
  all: number;
  active: number;
  pending: number;
  expired: number;
  draft: number;
}
