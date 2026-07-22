// ─── Scholarship domain types (inlined from legacy types/index.ts) ───────────

export type HrScholarshipStatus = 'draft' | 'pending' | 'active' | 'expired' | 'closed';

export interface HrScholarship {
  id: string;
  title: string;
  company: string;
  description: string;
  amount: number;
  amountCurrency?: string;
  deadline: string;
  status: HrScholarshipStatus;
  applicationCount: number;
  awardedCount: number;
  totalSlots: number;
  requirements?: string[];
  benefits?: string[];
  targetMajors?: string[];
  targetUniversities?: string[];
  level?: string[];
  minGPA?: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}
export interface HrScholarshipCreateInput {
  title: string;
  company?: string;
  description: string;
  amount: number;
  amountCurrency?: string;
  deadline: string;
  status: HrScholarshipStatus;
  totalSlots: number;
  minGPA?: number;
  targetMajors?: string[];
  requirements?: string[];
  benefits?: string[];
}
export type HrScholarshipUpdateInput = Partial<HrScholarshipCreateInput>;

export interface HrScholarshipListItem {
  id: string;
  title: string;
  company: string;
  description: string;
  amount: number;
  deadline: string;
  status: HrScholarshipStatus;
  applicationCount: number;
  awardedCount: number;
  totalSlots: number;
  minGPA?: number;
  imageUrl?: string;
  targetMajors?: string[];
  requirements?: string[];
  benefits?: string[];
  createdAt: string;
}

export interface HrScholarshipListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: HrScholarshipStatus | 'all';
  sort?: 'createdAt' | 'deadline' | 'amount';
  order?: 'asc' | 'desc';
}

export interface HrScholarshipApplicationsParams {
  page?: number;
  limit?: number;
  status?: HrApplicationStatus;
}

export type HrApplicationStatus = 'submitted' | 'under_review' | 'approved' | 'rejected';

export type HrApplicationActionStatus = 'under_review' | 'approved' | 'rejected';

export interface HrScholarshipApplicationItem {
  id: string;
  scholarshipId: string;
  studentId: string;
  studentFullName: string | null;
  studentEmail: string | null;
  studentAvatarUrl: string | null;
  status: HrApplicationStatus;
  submittedAt: string;
}

export interface HrScholarshipApplicationDetail extends HrScholarshipApplicationItem {
  note: string | null;
  feedback: string | null;
  submittedFormUrl: string | null;
  awardedAmount: number | null;
  decisionDate: string | null;
  updatedAt: string;
}

export interface HrPaginatedResult<T> {
  items: T[];
  total: number;
  perPage: number;
  currentPage: number;
  totalPages: number;
}
