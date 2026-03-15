import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './api';

// ==============================|| COMPANY TYPES — khớp với CompanyDetailResponse của backend ||============================== //

export interface CompanyJobIndustry {
  id: string;
  name: string;
}

/**
 * Mapping 1-1 với HrCompanyMapper.toCompanyDetailResponse()
 *
 * Nguồn dữ liệu:
 *   - name, description, logoUrl, coverUrl, contactEmail, contactPhone, websiteUrl, address,
 *     province, ward → bảng organizations (join qua company.organization_id)
 *   - jobIndustry      → bảng job_industries (join qua company.job_industry_id)
 *   - employeeCount, followerCount, workingDays, isVerified,
 *     facebookUrl, linkedinUrl, metadata → bảng companies
 *
 * ⚠️  Các field KHÔNG có trong DB (luôn null/rỗng từ API):
 *   - province  → DB thường null vì addr là free-text
 *   - ward      → DB thường null vì addr là free-text
 *   - coverUrl  → organizations.cover_url (có column, nhưng data MB Bank đang trống)
 */
export interface CompanyProfile {
  id: string;
  organizationId: string;
  // --- từ organizations ---
  name: string;
  description: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  websiteUrl: string | null;
  address: string | null;
  province: string | null; // NOTE: thường null — chưa có UI chọn tỉnh/thành
  ward: string | null; // NOTE: thường null — chưa có UI chọn phường/xã
  // --- từ job_industries (ManyToOne) ---
  jobIndustry: CompanyJobIndustry | null;
  // --- từ companies ---
  employeeCount: string | null;
  followerCount: number;
  workingDays: string | null;
  isVerified: boolean;
  socialLinks: Record<string, string> | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateCompanyProfileDto {
  // organizations fields
  name?: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
  address?: string;
  provinceId?: string; // UUID — hiện FE chưa có UI chọn
  wardId?: string; // UUID — hiện FE chưa có UI chọn
  // companies fields
  jobIndustryId?: string;
  employeeCount?: string;
  workingDays?: string;
  socialLinks?: Record<string, string>;
}

export interface UploadImageResult {
  url: string;
  key: string;
  bucket: string;
  originalName: string;
  size: number;
  mimetype: string;
}

interface UploadCompanyImageParams {
  file: File;
  subfolder?: string;
}

// ==============================|| QUERY KEYS ||============================== //

export const companyKeys = {
  all: ['company'] as const,
  myCompany: () => [...companyKeys.all, 'my-company'] as const,
  industries: () => [...companyKeys.all, 'industries'] as const
};

// ==============================|| HOOKS ||============================== //

/**
 * GET /admin/hr/my-company
 * Lấy company profile của HR đang đăng nhập (dựa vào accounts.company_id)
 */
export const useMyCompany = () => {
  return useQuery({
    queryKey: companyKeys.myCompany(),
    queryFn: async (): Promise<CompanyProfile> => {
      const { data } = await apiClient.get('/admin/hr/my-company');
      const d = data.data;
      // Map snake_case to camelCase
      return {
        id: d.id,
        organizationId: d.organization_id || d.organizationId,
        name: d.name,
        description: d.description,
        logoUrl: d.logo_url || d.logoUrl || null,
        coverUrl: d.cover_url || d.coverUrl || null,
        contactEmail: d.contact_email || d.contactEmail || null,
        contactPhone: d.contact_phone || d.contactPhone || null,
        websiteUrl: d.website_url || d.websiteUrl || null,
        address: d.address || null,
        province: d.province || null,
        ward: d.ward || null,
        jobIndustry: d.job_industry || d.jobIndustry || null,
        employeeCount: d.employee_count || d.employeeCount || null,
        followerCount: d.follower_count || d.followerCount || 0,
        workingDays: d.working_days || d.workingDays || null,
        isVerified: d.is_verified || d.isVerified || false,
        socialLinks: d.social_links || d.socialLinks || null,
        metadata: d.metadata || null,
        createdAt: d.created_at || d.createdAt,
        updatedAt: d.updated_at || d.updatedAt
      };
    },
    retry: 1,
    staleTime: 5 * 60 * 1000 // 5 phút
  });
};

/**
 * PATCH /admin/hr/my-company
 * Cập nhật company profile
 */
export const useUpdateCompanyProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: UpdateCompanyProfileDto): Promise<CompanyProfile> => {
      // Map camelCase DTO back to snake_case for the backend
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
        social_links: dto.socialLinks
      };

      // Xóa các key undefined để payload gọn nhẹ
      Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

      const { data } = await apiClient.patch('/admin/hr/my-company', payload);
      const d = data.data;

      return {
        id: d.id,
        organizationId: d.organization_id || d.organizationId,
        name: d.name,
        description: d.description,
        logoUrl: d.logo_url || d.logoUrl || null,
        coverUrl: d.cover_url || d.coverUrl || null,
        contactEmail: d.contact_email || d.contactEmail || null,
        contactPhone: d.contact_phone || d.contactPhone || null,
        websiteUrl: d.website_url || d.websiteUrl || null,
        address: d.address || null,
        province: d.province || null,
        ward: d.ward || null,
        jobIndustry: d.job_industry || d.jobIndustry || null,
        employeeCount: d.employee_count || d.employeeCount || null,
        followerCount: d.follower_count || d.followerCount || 0,
        workingDays: d.working_days || d.workingDays || null,
        isVerified: d.is_verified || d.isVerified || false,
        socialLinks: d.social_links || d.socialLinks || null,
        metadata: d.metadata || null,
        createdAt: d.created_at || d.createdAt,
        updatedAt: d.updated_at || d.updatedAt
      };
    },
    onSuccess: (updatedCompany) => {
      // Update cache ngay lập tức
      queryClient.setQueryData(companyKeys.myCompany(), updatedCompany);
    }
  });
};

/**
 * POST /upload/image?type=public&subfolder=...
 * Reuse backend upload module for company assets and rich text editor images.
 */
export const useUploadCompanyImage = () => {
  return useMutation({
    mutationFn: async ({ file, subfolder = 'companies' }: UploadCompanyImageParams): Promise<UploadImageResult> => {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await apiClient.post(
        `/admin/hr/upload/image?type=public&subfolder=${encodeURIComponent(subfolder)}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      // Some endpoints are wrapped as { data: ... }, others return raw payload.
      const payload = (data?.data ?? data) as UploadImageResult;
      return payload;
    },
  });
};

/**
 * GET /admin/hr/job-industries
 * Danh sách ngành nghề cho dropdown (từ bảng job_industries)
 * Backend trả: [{ id: uuid, name: string, description: string, ... }]
 */
export const useJobIndustries = () => {
  return useQuery({
    queryKey: companyKeys.industries(),
    queryFn: async (): Promise<CompanyJobIndustry[]> => {
      const { data } = await apiClient.get('/admin/hr/job-industries');
      // Backend trả mảng JobIndustry entity thô — chỉ lấy id + name
      return (data.data as Array<{ id: string; name: string; [key: string]: unknown }>).map((item) => ({ id: item.id, name: item.name }));
    },
    staleTime: 10 * 60 * 1000 // 10 phút (ít thay đổi)
  });
};

// ==============================|| CONSTANTS ||============================== //

/**
 * Khớp với EmployeeCountEnum trong company.entity.ts
 */
export const EMPLOYEE_COUNT_OPTIONS = ['1-10', '10-50', '50-200', '200-500', '500-1000', '1000-5000', '5000+'];
