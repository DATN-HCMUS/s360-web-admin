export const ACTION_COLOR_MAP: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'> = {
  JOB_CREATED: 'success',
  JOB_UPDATED: 'info',
  JOB_PUBLISHED: 'success',
  JOB_CLOSED: 'warning',
  JOB_DELETED: 'error',
  JOB_MODERATED: 'warning',
  JOB_STATUS_UPDATED: 'warning',
  APPLICATION_STATUS_CHANGED: 'primary',
  INTERVIEW_SCHEDULED: 'success',
  INTERVIEW_UPDATED: 'info',
  INTERVIEW_CANCELED: 'error',
  APPEAL_REVIEWED: 'warning',
  OFFER_SENT: 'success',
  OFFER_REVOKED: 'error',
  MEMBER_INVITED: 'success',
  MEMBER_ROLE_UPDATED: 'warning',
  MEMBER_DEACTIVATED: 'error',
  MEMBER_REACTIVATED: 'success',
  COMPANY_APPROVED: 'success',
  COMPANY_REJECTED: 'error',
  SKILL_CREATED: 'success',
  SKILL_UPDATED: 'info',
  SKILL_DELETED: 'error'
};

export const ACTION_LABEL_MAP: Record<string, string> = {
  JOB_CREATED: 'Tạo tin tuyển dụng',
  JOB_UPDATED: 'Cập nhật tin',
  JOB_PUBLISHED: 'Đăng tin',
  JOB_CLOSED: 'Đóng tin',
  JOB_DELETED: 'Xóa tin',
  JOB_MODERATED: 'Duyệt tin',
  JOB_STATUS_UPDATED: 'Đổi trạng thái tin',
  APPLICATION_STATUS_CHANGED: 'Cập nhật ứng viên',
  INTERVIEW_SCHEDULED: 'Lên lịch phỏng vấn',
  INTERVIEW_UPDATED: 'Cập nhật lịch PV',
  INTERVIEW_CANCELED: 'Hủy lịch phỏng vấn',
  APPEAL_REVIEWED: 'Xét kháng nghị',
  OFFER_SENT: 'Gửi đề xuất',
  OFFER_REVOKED: 'Thu hồi đề xuất',
  MEMBER_INVITED: 'Mời thành viên',
  MEMBER_ROLE_UPDATED: 'Cập nhật vai trò',
  MEMBER_DEACTIVATED: 'Vô hiệu hóa thành viên',
  MEMBER_REACTIVATED: 'Kích hoạt lại thành viên',
  COMPANY_CREATED: 'Tạo công ty',
  COMPANY_UPDATED: 'Cập nhật công ty',
  COMPANY_APPROVED: 'Duyệt công ty',
  COMPANY_REJECTED: 'Từ chối công ty',
  COMPANY_DELETED: 'Xóa công ty',
  SKILL_CREATED: 'Tạo kỹ năng',
  SKILL_UPDATED: 'Cập nhật kỹ năng',
  SKILL_DELETED: 'Xóa kỹ năng',
  ADMIN_LOGIN: 'Đăng nhập admin',
  ADMIN_LOGOUT: 'Đăng xuất admin'
};

export const RESOURCE_TYPE_OPTIONS = ['JOB', 'APPLICATION', 'INTERVIEW', 'MEMBER', 'COMPANY', 'SKILL', 'ACCOUNT'];
export const ACTION_OPTIONS = Object.keys(ACTION_LABEL_MAP);

export const ACTOR_ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'mod', label: 'Kiểm duyệt viên' },
  { value: 'hr_owner', label: 'HR Owner' },
  { value: 'hr_admin', label: 'HR Admin' },
  { value: 'hr_member', label: 'HR Member' }
];
