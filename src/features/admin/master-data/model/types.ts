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
