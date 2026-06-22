import { apiRequest } from 'shared/api/client';

export interface AccountNotificationData {
  status?: string;
  /** camelCase from backend (sent as notifType) */
  notifType?: string;
  /** snake_case fallback */
  notif_type?: string;
  /** Job ID for job-related notifications */
  jobId?: string;
  job_id?: string;
  /** Backend-canonical key (matches NOTIFICATION_REQUIRED_KEYS) */
  screenURL?: string;
  /** Legacy alias kept for backwards compatibility */
  screen_u_r_l?: string;
  [key: string]: unknown;
}

export interface AccountNotificationItem {
  account_id: string;
  seen_at: string | null;
  job_id?: string | null;
  title: string;
  body: string;
  image_url?: string | null;
  date_send: string;
  data?: AccountNotificationData;
  id: string;
}

export interface AccountNotificationResponse {
  code?: number;
  message?: string;
  data: AccountNotificationItem[];
  meta?: {
    total?: number;
    per_page?: number;
    current_page?: number;
    total_pages?: number;
    from?: number;
    to?: number;
  };
}

interface FetchOptions {
  page?: number;
  limit?: number;
}

export async function getAccountNotifications(opts: FetchOptions = {}) {
  const { page = 1, limit = 20 } = opts;
  const url = `/notification/notification-account?page=${page}&limit=${limit}`;
  return apiRequest<AccountNotificationResponse>({
    url,
    method: 'GET'
  });
}

export async function markNotificationAsSeen(notificationId: string) {
  return apiRequest({
    url: '/notification/mark-seen',
    method: 'POST',
    data: {
      job_id: notificationId
    }
  });
}

export default getAccountNotifications;
