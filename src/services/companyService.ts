import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './api';

// ==============================|| COMPANY TYPES ||============================== //

export interface CompanyJobIndustry {
  id: string;
  name: string;
}

export interface CompanyProfile {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  websiteUrl: string | null;
  address: string | null;
  province: string | null;
  ward: string | null;
  jobIndustry: CompanyJobIndustry | null;
  employeeCount: string | null;
  followerCount: number;
  workingDays: string | null;
  isVerified: boolean;
  facebookUrl: string | null;
  linkedinUrl: string | null;
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateCompanyProfileDto {
  name?: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
  address?: string;
  provinceId?: string;
  wardId?: string;
  jobIndustryId?: string;
  employeeCount?: string;
  workingDays?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
}

// ==============================|| MOCK DATA ||============================== //

// Mock data khớp với cấu trúc dữ liệu hiển thị trên FE mobile
const MOCK_COMPANY: CompanyProfile = {
  id: 'c1a2b3c4-d5e6-f7a8-b9c0-d1e2f3a4b5c6',
  organizationId: 'o1a2b3c4-d5e6-f7a8-b9c0-d1e2f3a4b5c6',
  name: 'FPT Software',
  description:
    '<p>FPT Software là công ty phần mềm lớn nhất Việt Nam và nằm trong top 100 công ty outsourcing lớn nhất thế giới. Với hơn 20 năm kinh nghiệm, FPT Software cung cấp các giải pháp công nghệ tiên tiến cho các khách hàng toàn cầu.</p><p>Chúng tôi chuyên về: Digital Transformation, Cloud Migration, AI/ML Solutions, và Enterprise Software Development. Đội ngũ hơn 27,000 nhân viên tại 27 quốc gia.</p>',
  logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/FPT_logo_2010.svg/1200px-FPT_logo_2010.svg.png',
  coverUrl: null,
  contactEmail: 'hr@fpt-software.com',
  contactPhone: '(028) 7300 7300',
  websiteUrl: 'https://www.fpt-software.com',
  address: 'Lot T2, D1 Road, Saigon Hi-Tech Park',
  province: 'Hồ Chí Minh',
  ward: 'Tân Phú',
  jobIndustry: { id: 'ind-1', name: 'Công nghệ thông tin' },
  employeeCount: '5000+',
  followerCount: 15420,
  workingDays: 'Thứ 2 - Thứ 6 (8:00 - 17:30)',
  isVerified: true,
  facebookUrl: 'https://facebook.com/fptsoftware',
  linkedinUrl: 'https://linkedin.com/company/fpt-software',
  metadata: null,
  createdAt: '2024-01-15T08:00:00.000Z',
  updatedAt: '2025-02-28T10:30:00.000Z'
};

// Delay helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Toggle true/false khi có API thật
const USE_MOCK = false;

// In-memory mock store để lưu thay đổi trong session
let mockCompanyStore: CompanyProfile = { ...MOCK_COMPANY };

// ==============================|| QUERY KEYS ||============================== //

export const companyKeys = {
  all: ['company'] as const,
  myCompany: () => [...companyKeys.all, 'my-company'] as const,
  industries: () => [...companyKeys.all, 'industries'] as const
};

// ==============================|| HOOKS ||============================== //

/** Lấy company profile của HR đang đăng nhập */
export const useMyCompany = () => {
  return useQuery({
    queryKey: companyKeys.myCompany(),
    queryFn: async (): Promise<CompanyProfile> => {
      if (USE_MOCK) {
        await delay(600);
        return { ...mockCompanyStore };
      }
      const { data } = await apiClient.get('/admin/hr/my-company');
      return data.data;
    }
  });
};

/** Update company profile */
export const useUpdateCompanyProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: UpdateCompanyProfileDto): Promise<CompanyProfile> => {
      if (USE_MOCK) {
        await delay(800);
        // Resolve jobIndustry from ID
        const jobIndustry = dto.jobIndustryId
          ? MOCK_JOB_INDUSTRIES.find((ind) => ind.id === dto.jobIndustryId) || mockCompanyStore.jobIndustry
          : mockCompanyStore.jobIndustry;

        // Merge updates into mock store (persist within session)
        mockCompanyStore = {
          ...mockCompanyStore,
          ...dto,
          jobIndustry,
          updatedAt: new Date().toISOString()
        } as CompanyProfile;

        return { ...mockCompanyStore };
      }
      const { data } = await apiClient.patch('/admin/hr/my-company', dto);
      return data.data;
    },
    onSuccess: (updatedCompany) => {
      // Update cache ngay lập tức thay vì refetch
      queryClient.setQueryData(companyKeys.myCompany(), updatedCompany);
    }
  });
};

export const useJobIndustries = () => {
  return useQuery({
    queryKey: companyKeys.industries(),
    queryFn: async (): Promise<CompanyJobIndustry[]> => {
      if (USE_MOCK) return MOCK_JOB_INDUSTRIES;
      const { data } = await apiClient.get('/admin/hr/job-industries');
      return data.data;
    }
  });
};

/** Upload ảnh logo/cover cho company */
export const useUploadCompanyImage = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      // Giả sử API upload dùng endpoint này
      const { data } = await apiClient.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // Tùy theo response của backend, thường có field "url" or "link"
      return data.data?.url || data.url;
    }
  });
};

// ==============================|| MOCK INDUSTRIES ||============================== //

export const MOCK_JOB_INDUSTRIES: CompanyJobIndustry[] = [
  { id: 'ind-1', name: 'Công nghệ thông tin' },
  { id: 'ind-2', name: 'Tài chính - Ngân hàng' },
  { id: 'ind-3', name: 'Giáo dục - Đào tạo' },
  { id: 'ind-4', name: 'Y tế - Dược phẩm' },
  { id: 'ind-5', name: 'Bất động sản' },
  { id: 'ind-6', name: 'Marketing - Truyền thông' },
  { id: 'ind-7', name: 'Sản xuất - Chế biến' },
  { id: 'ind-8', name: 'Logistics - Vận tải' },
  { id: 'ind-9', name: 'Bán lẻ - Thương mại điện tử' },
  { id: 'ind-10', name: 'Tư vấn - Dịch vụ' }
];

export const EMPLOYEE_COUNT_OPTIONS = ['1-10', '10-50', '50-200', '200-500', '500-1000', '1000-5000', '5000+'];
