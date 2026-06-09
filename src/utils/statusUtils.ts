import { StudentScholarshipStatus } from '../types';

export interface StatusConfig {
  label: string;
  color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
}

/**
 * Cấu hình cho trạng thái HỒ SƠ của sinh viên
 */
export const getStudentScholarshipStatusConfig = (status: string | StudentScholarshipStatus): StatusConfig => {
  const s = status?.toLowerCase();

  switch (s) {
    case StudentScholarshipStatus.DRAFT:
      return { label: 'Bản nháp', color: 'default' };
    case StudentScholarshipStatus.SUBMITTED:
      return { label: 'Đã nộp', color: 'warning' };
    case StudentScholarshipStatus.UNDER_REVIEW:
      return { label: 'Đang xét duyệt', color: 'info' };
    case StudentScholarshipStatus.NEED_MODIFICATION:
      return { label: 'Cần bổ sung', color: 'warning' };
    case StudentScholarshipStatus.APPROVED:
      return { label: 'Đã duyệt', color: 'success' };
    case StudentScholarshipStatus.REJECTED:
      return { label: 'Từ chối', color: 'error' };
    case StudentScholarshipStatus.AWARDED:
      return { label: 'Đã trao', color: 'success' };
    case StudentScholarshipStatus.CANCELLED:
      return { label: 'Đã hủy', color: 'default' };
    default:
      return { label: status || 'N/A', color: 'default' };
  }
};

/**
 * Cấu hình cho trạng thái của CHƯƠNG TRÌNH HỌC BỔNG
 * @param status Trạng thái hiện tại (active, draft, pending, v.v.)
 * @param deadline Hạn nộp hồ sơ
 */
export const getScholarshipProgramStatusConfig = (status: string, deadline?: string | Date): StatusConfig => {
  const s = status?.toLowerCase();

  // Kiểm tra nếu đã hết hạn nộp (deadline)
  if (deadline) {
    const deadlineDate = new Date(deadline);
    const now = new Date();
    // Reset giờ để so sánh chính xác theo ngày
    deadlineDate.setHours(23, 59, 59, 999);
    if (now > deadlineDate) {
      return { label: 'Đã đóng', color: 'error' };
    }
  }

  switch (s) {
    case 'open':
    case 'active':
      return { label: 'Đang mở', color: 'success' };
    case 'closed':
    case 'inactive':
      return { label: 'Đã đóng', color: 'error' };
    case 'pending_approval':
    case 'pending':
      return { label: 'Chờ duyệt', color: 'warning' };
    case 'draft':
      return { label: 'Bản nháp', color: 'default' };
    case 'archived':
      return { label: 'Lưu trữ', color: 'default' };
    default:
      return { label: status || 'N/A', color: 'default' };
  }
};
