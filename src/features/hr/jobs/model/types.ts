// ─── Job domain types (inlined from legacy types/index.ts) ─────────────────

export type HrJobStatus = 'active' | 'pending' | 'expired' | 'draft';

export type HrJobLifecycleStatus = 'draft' | 'pending_moderation' | 'hidden_by_report' | 'active' | 'rejected' | 'closed' | 'deleted';

export type HrJobStatusUpdate = HrJobStatus | HrJobLifecycleStatus;

export type HrScreeningQuestionType = 'text' | 'single_choice' | 'multiple_choice' | 'multi_choice';

export interface HrScreeningQuestionOption {
  id?: string;
  content: string;
  displayOrder?: number;
}

export interface HrScreeningQuestion {
  id?: string;
  questionId?: string;
  content: string;
  type: HrScreeningQuestionType;
  isRequired: boolean;
  displayOrder: number;
  options: HrScreeningQuestionOption[];
}

export interface HrJobQuestionsResponse {
  jobId: string;
  questions: HrScreeningQuestion[];
}

export interface HrJobQuestionsUpsertInput {
  questions: Array<{
    id?: string;
    content: string;
    type: HrScreeningQuestionType;
    isRequired?: boolean;
    displayOrder?: number;
    options?: HrScreeningQuestionOption[];
  }>;
}

export interface HrJobModerationLog {
  id: string;
  fromStatus: HrJobLifecycleStatus;
  toStatus: HrJobLifecycleStatus;
  reason: string | null;
  actorAccountId: string | null;
  actorEmail: string | null;
  createdAt: string;
}

export interface HrJobModerationLogsResponse {
  jobId: string;
  logs: HrJobModerationLog[];
}

export type HrJobModerationAppealStatus = 'pending' | 'approved' | 'rejected';

export interface HrJobModerationAppeal {
  id: string;
  jobId: string;
  companyId: string;
  status: HrJobModerationAppealStatus;
  reason: string;
  createdAt: string;
}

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
  min: number | null;
  max: number | null;
  type: 'negotiable' | 'range' | 'fixed';
  currency: { id: string; code: string; symbol: string } | null;
}

export interface JobSkill {
  id: string;
  name: string;
}

export type HrJobAiSummaryStatus = 'not_generated' | 'queued' | 'generating' | 'success' | 'failed';

export interface HrJobAiSummaryContent {
  highlight?: string;
  summary?: string;
  keyPoints?: string[];
  bullets: string[];
  mustHaveSkills?: string[];
  benefits?: string[];
  salaryNote?: string;
}

export interface HrJobAiSummary extends HrJobAiSummaryContent {
  translations?: Record<string, HrJobAiSummaryContent>;
}

export interface HrJobAiExtractedSkill {
  id?: string;
  name: string;
  confidence: number;
  source: 'job_text' | 'job_function';
  evidence?: string;
}

export interface HrJobListItem {
  id: string;
  title: string;
  status?: HrJobLifecycleStatus;
  company: JobCompanyDetail;
  jobType: string;
  location: JobLocationDetail;
  salary: JobSalaryDetail;
  jobIndustry: { id: string; name: string } | null;
  jobFunction: { id: string; name: string } | null;
  jobExperienceLevel: { id: string; name: string } | null;
  skills: JobSkill[];
  aiExtractedSkills?: HrJobAiExtractedSkill[];
  aiSummary?: HrJobAiSummary | null;
  aiSummaryStatus?: HrJobAiSummaryStatus;
  aiSummaryGeneratedAt?: string | null;
  aiSummaryError?: string | null;
  applyCount: number;
  viewCount?: number;
  deadline: string;
  isActive: boolean;
  createdAt: string;
  publishDate?: string;
}

export interface HrJobDetail {
  id: string;
  title: string;
  status?: HrJobLifecycleStatus;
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
  aiExtractedSkills?: HrJobAiExtractedSkill[];
  aiSummary?: HrJobAiSummary | null;
  aiSummaryStatus?: HrJobAiSummaryStatus;
  aiSummaryGeneratedAt?: string | null;
  aiSummaryError?: string | null;
  applicationMethod: string;
  applicationUrl?: string;
  applicationEmail?: string;
  applyCount: number;
  viewCount?: number;
  deadline: string;
  isActive: boolean;
  isApplied?: boolean;
  createdAt: string;
  updatedAt: string;
  publishDate?: string;
}

export interface HrJob {
  id: string;
  title: string;
  status?: HrJobLifecycleStatus;
  description: string;
  requirements: string;
  benefits: string;
  jobType: string;
  jobIndustryId?: string;
  jobFunctionId?: string;
  jobExperienceLevelId?: string;
  address?: string;
  provinceId?: string;
  wardId?: string;
  salaryMin?: number;
  salaryMax?: number;
  currencyId?: string;
  applicationMethod?: string;
  applicationUrl?: string;
  applicationEmail?: string;
  deadline: string;
  isActive?: boolean;
  createdAt?: string;
  publishDate?: string;
  updatedAt?: string;
}

export interface HrJobCreateInput {
  title: string;
  description: string;
  requirements: string;
  benefits: string;
  jobType: string;
  jobIndustryId?: string;
  category?: string;
  jobFunctionId?: string;
  subCategory?: string;
  jobExperienceLevelId: string;
  address?: string;
  provinceId?: string;
  wardId?: string;
  salaryMin?: number;
  salaryMax?: number;
  currencyId?: string;
  applicationMethod?: string;
  applicationUrl?: string;
  applicationEmail?: string;
  deadline: string;
  publishDate?: string;
  isActive?: boolean;
}

export type HrJobUpdateInput = Partial<HrJobCreateInput>;

export interface HrJobFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: HrJobStatus | 'all';
  sortBy?: 'created_at' | 'deadline' | 'title' | 'apply_count';
  sortOrder?: 'asc' | 'desc';
}

export interface HrJobStatusCounts {
  all: number;
  active: number;
  pending: number;
  expired: number;
  draft: number;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterField {
  field: string;
  type: string;
  label: string;
  options: FilterOption[];
}

export interface IndustryFunctionMapping {
  industryId: string;
  functionId: string;
}

export interface FunctionSkillMapping {
  functionId: string;
  skillId: string;
  type: 'core' | 'support';
}

export interface FilterTaxonomy {
  industryFunctions: IndustryFunctionMapping[];
  functionSkills: FunctionSkillMapping[];
}

export interface FilterOptionsResponseData {
  filters: FilterField[];
  taxonomy?: FilterTaxonomy;
}
export * from './candidateTypes';
