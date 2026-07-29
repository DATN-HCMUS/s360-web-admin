import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { type AccountNotificationItem, getAccountNotifications, markNotificationAsSeen } from 'shared/api/notificationApi';

const POLL_INTERVAL_MS = 10_000;

interface UseRoleShellNotificationsOptions {
  showNotifications: boolean;
  enableNotificationPolling: boolean;
}

export interface UseRoleShellNotificationsReturn {
  notifications: AccountNotificationItem[];
  loadingNotifs: boolean;
  unreadCount: number;
  markingSeenId: string | null;
  notifAnchor: null | HTMLElement;
  setNotifAnchor: (el: null | HTMLElement) => void;
  handleNotificationClick: (notification: AccountNotificationItem) => void;
}

export function useRoleShellNotifications({
  showNotifications,
  enableNotificationPolling
}: UseRoleShellNotificationsOptions): UseRoleShellNotificationsReturn {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<AccountNotificationItem[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [markingSeenId, setMarkingSeenId] = useState<string | null>(null);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);

  useEffect(() => {
    if (!showNotifications) return;

    let active = true;

    const fetchNotifs = async (showLoading = false) => {
      if (showLoading) setLoadingNotifs(true);
      try {
        const res = await getAccountNotifications({ page: 1, limit: 20 });
        if (active) setNotifications(res.data ?? []);
      } catch {
        if (active) setNotifications([]);
      } finally {
        if (active && showLoading) setLoadingNotifs(false);
      }
    };

    void fetchNotifs(true);

    let timerId: number | undefined;
    if (enableNotificationPolling) {
      timerId = window.setInterval(() => void fetchNotifs(), POLL_INTERVAL_MS);
    }

    return () => {
      active = false;
      if (timerId !== undefined) clearInterval(timerId);
    };
  }, [showNotifications, enableNotificationPolling]);

  const unreadCount = notifications.filter((n) => n.seen_at == null).length;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleNotificationClick = (notification: AccountNotificationItem & { job_id?: any }) => {
    setNotifAnchor(null);
    const rawUrl = notification.data?.screenURL ?? notification.data?.screen_u_r_l;
    let targetUrl = typeof rawUrl === 'string' && rawUrl ? rawUrl : undefined;

    if (notification.data) {
      const notifType = notification.data.notifType ?? notification.data.notif_type;
      const jobId = notification.data.jobId ?? notification.data.job_id;
      if (notifType === 'INTERVIEW') {
        targetUrl = '/hr/interviews';
      } else if ((notifType === 'APPLICATION_STATUS' || notifType === 'OFFER_RESPONDED') && jobId) {
        targetUrl = `/hr/jobs/${jobId}`;
      } else if ((notifType === 'JOB_MODERATION' || notifType === 'APPEAL_RESULT') && jobId) {
        targetUrl = `/hr/jobs/${jobId}`;
      }
    }

    const isUnread = notification.seen_at == null;

    if (isUnread) {
      setMarkingSeenId(notification.id);
      markNotificationAsSeen(notification.job_id || notification.id)
        .catch(() => undefined)
        .finally(() => {
          setMarkingSeenId((cur) => (cur === notification.id ? null : cur));
          setNotifications((prev) =>
            prev.map((n) => (n.id === notification.id ? { ...n, seen_at: n.seen_at ?? new Date().toISOString() } : n))
          );
        });
    }

    if (targetUrl) navigate(targetUrl);
  };

  return {
    notifications,
    loadingNotifs,
    unreadCount,
    markingSeenId,
    notifAnchor,
    setNotifAnchor,
    handleNotificationClick: handleNotificationClick as (notification: AccountNotificationItem) => void
  };
}
