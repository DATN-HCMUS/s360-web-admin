export type MasterDataStatus = 'active' | 'inactive' | 'deprecated';

export type MasterDataResource =
  | 'job-industries'
  | 'job-functions'
  | 'job-experience-levels'
  | 'skills';

export interface AdminMasterDataItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: MasterDataStatus;
  createdAt: string;
  updatedAt: string;
}

export type AdminJobIndustry = AdminMasterDataItem;

export interface AdminMasterDataFilters {
  search?: string;
  status?: MasterDataStatus;
}

export type AdminJobIndustryFilters = AdminMasterDataFilters;

export interface AdminCreateMasterDataInput {
  code: string;
  name: string;
  description?: string;
}

export type AdminCreateJobIndustryInput = AdminCreateMasterDataInput;

export interface AdminUpdateMasterDataInput {
  id: string;
  code?: string;
  name?: string;
  description?: string;
  status?: MasterDataStatus;
}

export type AdminUpdateJobIndustryInput = AdminUpdateMasterDataInput;

export interface RawAdminMasterDataItem {
  id: string;
  code?: string;
  name?: string;
  experience_level?: string;
  experienceLevel?: string;
  description?: string | null;
  status?: MasterDataStatus;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export type RawAdminJobIndustry = RawAdminMasterDataItem;

export type FunctionSkillType = 'core' | 'support';

export interface AdminMasterDataRef {
  id: string;
  code: string;
  name: string;
  status?: MasterDataStatus;
}

export interface AdminIndustryFunctionMapping {
  id: string;
  industryId: string;
  functionId: string;
  industry: AdminMasterDataRef | null;
  jobFunction: AdminMasterDataRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminFunctionSkillMapping {
  id: string;
  functionId: string;
  skillId: string;
  type: FunctionSkillType;
  jobFunction: AdminMasterDataRef | null;
  skill: AdminMasterDataRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminIndustryFunctionFilters {
  industryId?: string;
  functionId?: string;
  search?: string;
}

export interface AdminFunctionSkillFilters {
  functionId?: string;
  skillId?: string;
  type?: FunctionSkillType;
  search?: string;
}

export interface AdminCreateIndustryFunctionInput {
  industryId: string;
  functionId: string;
}

export interface AdminCreateFunctionSkillInput {
  functionId: string;
  skillId: string;
  type: FunctionSkillType;
}

export interface AdminUpdateFunctionSkillInput {
  id: string;
  type: FunctionSkillType;
}

export interface RawAdminMasterDataRef {
  id?: string;
  code?: string;
  name?: string;
  status?: MasterDataStatus;
}

export interface RawAdminIndustryFunctionMapping {
  id: string;
  industryId?: string;
  industry_id?: string;
  functionId?: string;
  function_id?: string;
  industry?: RawAdminMasterDataRef;
  jobFunction?: RawAdminMasterDataRef;
  job_function?: RawAdminMasterDataRef;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export interface RawAdminFunctionSkillMapping {
  id: string;
  functionId?: string;
  function_id?: string;
  skillId?: string;
  skill_id?: string;
  type?: FunctionSkillType;
  jobFunction?: RawAdminMasterDataRef;
  job_function?: RawAdminMasterDataRef;
  skill?: RawAdminMasterDataRef;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}
