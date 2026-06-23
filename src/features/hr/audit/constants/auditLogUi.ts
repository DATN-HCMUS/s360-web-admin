export const ACTION_COLOR_MAP: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'> = {
  JOB_CREATED: 'success',
  JOB_UPDATED: 'info',
  JOB_PUBLISHED: 'success',
  JOB_CLOSED: 'warning',
  JOB_DELETED: 'error',
  JOB_STATUS_UPDATED: 'warning',
  APPLICATION_STATUS_CHANGED: 'primary',
  INTERVIEW_SCHEDULED: 'success',
  INTERVIEW_UPDATED: 'info',
  INTERVIEW_CANCELED: 'error',
  OFFER_SENT: 'success',
  OFFER_REVOKED: 'error',
  MEMBER_INVITED: 'success',
  MEMBER_ROLE_UPDATED: 'warning',
  MEMBER_DEACTIVATED: 'error',
  MEMBER_REACTIVATED: 'success'
};

export const ACTION_LABEL_MAP: Record<string, string> = {
  JOB_CREATED: 'Tạo tin tuyển dụng',
  JOB_UPDATED: 'Cập nhật tin',
  JOB_PUBLISHED: 'Đăng tin',
  JOB_CLOSED: 'Đóng tin',
  JOB_DELETED: 'Xóa tin',
  JOB_STATUS_UPDATED: 'Đổi trạng thái tin',
  APPLICATION_STATUS_CHANGED: 'Cập nhật ứng viên',
  INTERVIEW_SCHEDULED: 'Lên lịch phỏng vấn',
  INTERVIEW_UPDATED: 'Cập nhật lịch PV',
  INTERVIEW_CANCELED: 'Hủy lịch phỏng vấn',
  OFFER_SENT: 'Gửi đề xuất',
  OFFER_REVOKED: 'Thu hồi đề xuất',
  MEMBER_INVITED: 'Mời thành viên',
  MEMBER_ROLE_UPDATED: 'Cập nhật vai trò',
  MEMBER_DEACTIVATED: 'Vô hiệu hóa thành viên',
  MEMBER_REACTIVATED: 'Kích hoạt lại thành viên'
};

export const RESOURCE_TYPE_OPTIONS = ['JOB', 'APPLICATION', 'INTERVIEW', 'MEMBER', 'COMPANY', 'OFFER'];
export const ACTION_OPTIONS = Object.keys(ACTION_LABEL_MAP);
