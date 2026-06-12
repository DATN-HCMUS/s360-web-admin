import type { HrJobListItem as JobListItem } from 'features/hr/jobs';
import { CheckCircle, HourglassEmpty, Block, DraftsOutlined } from '@mui/icons-material';

export const STATUS_CONFIG: Record<string, { label: string; icon: React.ReactNode }> = {
  active:  { label: 'Đang hoạt động', icon: <CheckCircle sx={{ fontSize: 20 }} /> },
  pending: { label: 'Chờ duyệt',      icon: <HourglassEmpty sx={{ fontSize: 20 }} /> },
  expired: { label: 'Hết hạn',        icon: <Block sx={{ fontSize: 20 }} /> },
  draft:   { label: 'Nháp',           icon: <DraftsOutlined sx={{ fontSize: 20 }} /> }
};

export const MARKET_INDUSTRIES = [
  { name: 'Công nghệ thông tin',        applications: 4820, growth: 24 },
  { name: 'Tài chính – Ngân hàng',      applications: 3210, growth: 11 },
  { name: 'Kỹ thuật & Sản xuất',        applications: 2590, growth: 8 },
  { name: 'Marketing & Truyền thông',   applications: 2140, growth: 16 },
  { name: 'Giáo dục & Đào tạo',         applications: 1540, growth: 19 },
];

export const IT_ROLES = [
  { role: 'Lập trình viên Backend',  pct: 28 },
  { role: 'Lập trình viên Frontend', pct: 21 },
  { role: 'Kỹ sư dữ liệu / AI', pct: 17 },
  { role: 'Kỹ sư DevOps / Cloud',     pct: 14 },
  { role: 'Lập trình viên di động',   pct: 11 },
];

export const HOT_ROLES_BY_INDUSTRY = {
  'Công nghệ thông tin': IT_ROLES,
  'Tài chính – Ngân hàng': [
    { role: 'Chuyên viên tín dụng', pct: 24 },
    { role: 'Phân tích tài chính', pct: 20 },
    { role: 'Giao dịch viên', pct: 17 },
    { role: 'Quản trị rủi ro', pct: 15 },
    { role: 'Kế toán tổng hợp', pct: 13 },
    { role: 'Kiểm toán nội bộ', pct: 11 },
  ],
  'Kỹ thuật & Sản xuất': [
    { role: 'Kỹ sư sản xuất', pct: 26 },
    { role: 'Kỹ sư cơ điện', pct: 21 },
    { role: 'Quản lý chất lượng (QA/QC)', pct: 18 },
    { role: 'Kỹ sư bảo trì', pct: 14 },
    { role: 'Lập kế hoạch sản xuất', pct: 12 },
    { role: 'Giám sát chuyền', pct: 9 },
  ],
  'Marketing & Truyền thông': [
    { role: 'Chuyên viên tiếp thị số', pct: 27 },
    { role: 'Chuyên viên tiếp thị nội dung', pct: 22 },
    { role: 'Chuyên viên tiếp thị hiệu suất', pct: 18 },
    { role: 'Chuyên viên mạng xã hội', pct: 14 },
    { role: 'Chuyên viên quan hệ công chúng', pct: 11 },
    { role: 'Chuyên viên thương hiệu', pct: 8 },
  ],
  'Giáo dục & Đào tạo': [
    { role: 'Giảng viên/Trainer', pct: 29 },
    { role: 'Chuyên viên học vụ', pct: 20 },
    { role: 'Tư vấn tuyển sinh', pct: 17 },
    { role: 'Thiết kế chương trình', pct: 13 },
    { role: 'Điều phối đào tạo', pct: 12 },
    { role: 'Chuyên viên khảo thí', pct: 9 },
  ],
} as const;

export interface TopViewedJobMockItem {
  id: string;
  title: string;
  views: number;
}

export const TOP_VIEWED_JOBS_MOCK: TopViewedJobMockItem[] = [
  { id: 'mock-1', title: 'Lập trình viên Frontend (React)', views: 3520 },
  { id: 'mock-2', title: 'Lập trình viên Backend (Node.js)', views: 3380 },
  { id: 'mock-3', title: 'Kỹ sư dữ liệu', views: 3140 },
  { id: 'mock-4', title: 'Kỹ sư kiểm thử phần mềm', views: 2910 },
  { id: 'mock-5', title: 'Chủ sở hữu sản phẩm', views: 2760 },
  { id: 'mock-6', title: 'Chuyên viên phân tích nghiệp vụ', views: 2630 },
  { id: 'mock-7', title: 'Kỹ sư DevOps', views: 2495 },
  { id: 'mock-8', title: 'Nhà thiết kế UI/UX', views: 2330 },
  { id: 'mock-9', title: 'Lập trình viên di động (Flutter)', views: 2190 },
  { id: 'mock-10', title: 'Kỹ sư AI', views: 2050 }
];

export const deriveJobStatus = (job: JobListItem): 'active' | 'pending' | 'expired' | 'draft' => {
  if (!job.isActive) return 'draft';
  if (new Date(job.deadline) <= new Date()) return 'expired';
  return 'active';
};

export const formatDeadline = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
