import apiClient from 'shared/api/client';
import { mapCompanyProfile } from '../model/mappers';
import type { CompanyJobIndustry, CompanyProfile, UpdateCompanyProfileDto } from '../model/types';

export const companyApi = {
  getMyCompany: async (): Promise<CompanyProfile> => {
    const { data } = await apiClient.get('/admin/hr/my-company');
    return mapCompanyProfile(data.data);
  },

  updateMyCompany: async (dto: UpdateCompanyProfileDto): Promise<CompanyProfile> => {
    const payload: Record<string, unknown> = {
      name: dto.name,
      description: dto.description,
      logo_url: dto.logoUrl,
      cover_url: dto.coverUrl,
      contact_email: dto.contactEmail,
      contact_phone: dto.contactPhone,
      website_url: dto.websiteUrl,
      address: dto.address,
      province_id: dto.provinceId,
      ward_id: dto.wardId,
      job_industry_id: dto.jobIndustryId,
      employee_count: dto.employeeCount,
      working_days: dto.workingDays,
      facebook_url: dto.facebookUrl,
      linkedin_url: dto.linkedinUrl
    };

    // Drop undefined keys so the PATCH payload stays minimal
    Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

    const { data } = await apiClient.patch('/admin/hr/my-company', payload);
    return mapCompanyProfile(data.data);
  },

  getJobIndustries: async (): Promise<CompanyJobIndustry[]> => {
    const { data } = await apiClient.get('/admin/hr/job-industries');
    return (data.data as Array<{ id: string; name: string; [key: string]: unknown }>).map((item) => ({ id: item.id, name: item.name }));
  }
};

