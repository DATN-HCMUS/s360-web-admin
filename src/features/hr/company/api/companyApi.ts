import apiClient from 'shared/api/client';
import { mapCompanyProfile } from '../model/mappers';
import type {
  CompanyJobIndustry,
  CompanyProfile,
  UpdateCompanyProfileDto,
  UploadImageResult,
  UploadCompanyImageParams
} from '../model/types';

export const companyApi = {
  getMyCompany: async (): Promise<CompanyProfile> => {
    const { data } = await apiClient.get('/admin/hr/my-company');
    return mapCompanyProfile(data.data);
  },

  updateMyCompany: async (dto: UpdateCompanyProfileDto): Promise<CompanyProfile> => {
    const normalizeOptionalString = (value: unknown): string | undefined => {
      if (value === undefined || value === null) return undefined;
      const normalized = String(value).trim();
      return normalized.length > 0 ? normalized : undefined;
    };

    const normalizeNullableString = (value: unknown): string | null | undefined => {
      if (value === undefined || value === null) return undefined;
      const normalized = String(value).trim();
      return normalized.length > 0 ? normalized : null;
    };

    const legalDocsInput = (dto.legalDocs ?? {}) as Record<string, unknown>;
    const taxCode = legalDocsInput.tax_code ?? legalDocsInput.taxCode;
    const businessLicenseUrl = legalDocsInput.business_license_url ?? legalDocsInput.businessLicenseUrl;
    const legalDocsPayload: Record<string, string> = {};

    if (taxCode !== undefined) {
      const normalizedTaxCode = normalizeOptionalString(taxCode);
      if (normalizedTaxCode) {
        legalDocsPayload.tax_code = normalizedTaxCode;
      }
    }

    if (businessLicenseUrl !== undefined) {
      const normalizedBusinessLicenseUrl = normalizeOptionalString(businessLicenseUrl);
      if (normalizedBusinessLicenseUrl) {
        legalDocsPayload.business_license_url = normalizedBusinessLicenseUrl;
      }
    }

    const payload: Record<string, unknown> = {
      name: normalizeOptionalString(dto.name) ?? dto.name,
      description: normalizeNullableString(dto.description),
      logo_url: normalizeOptionalString(dto.logoUrl),
      cover_url: normalizeOptionalString(dto.coverUrl),
      contact_email: normalizeNullableString(dto.contactEmail),
      contact_phone: normalizeNullableString(dto.contactPhone),
      website_url: normalizeNullableString(dto.websiteUrl),
      address: normalizeNullableString(dto.address),
      province_id: dto.provinceId,
      ward_id: dto.wardId,
      job_industry_id: dto.jobIndustryId,
      employee_count: normalizeOptionalString(dto.employeeCount),
      working_days: normalizeNullableString(dto.workingDays),
      social_links: dto.socialLinks,
      primary_domain: normalizeOptionalString(dto.primaryDomain),
      legal_docs: Object.keys(legalDocsPayload).length ? legalDocsPayload : undefined
    };

    // Drop undefined keys so the PATCH payload stays minimal
    Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

    const { data } = await apiClient.patch('/admin/hr/my-company', payload);
    return mapCompanyProfile(data.data);
  },

  getJobIndustries: async (): Promise<CompanyJobIndustry[]> => {
    const { data } = await apiClient.get('/admin/hr/job-industries');
    return (data.data as Array<{ id: string; name: string; [key: string]: unknown }>).map((item) => ({ id: item.id, name: item.name }));
  },

  uploadCompanyImage: async ({ file, subfolder = 'companies' }: UploadCompanyImageParams): Promise<UploadImageResult> => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post(`/admin/hr/upload/image?type=public&subfolder=${encodeURIComponent(subfolder)}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    const payload = (data?.data ?? data) as UploadImageResult;
    return payload;
  }
};
