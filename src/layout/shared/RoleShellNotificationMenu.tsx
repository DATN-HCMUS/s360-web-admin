import { Box, Chip, Divider, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { type AccountNotificationItem } from 'shared/api/notificationApi';
import { useTranslation } from 'react-i18next';

interface RoleShellNotificationMenuProps {
  anchorEl: null | HTMLElement;
  onClose: () => void;
  notifications: AccountNotificationItem[];
  loadingNotifs: boolean;
  unreadCount: number;
  markingSeenId: string | null;
  onNotifClick: (notification: AccountNotificationItem) => void;
}

const NOTIF_STATUS_MAP: Record<string, string> = {
  pending_confirmation: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  reschedule_requested: 'Yêu cầu đổi lịch',
  completed: 'Hoàn thành',
  canceled: 'Đã hủy',
  applied: 'Đã ứng tuyển',
  waiting: 'Chờ xét duyệt',
  passedcv: 'Qua CV',
  interview: 'Phỏng vấn',
  offer: 'Offer',
  offer_accepted: 'Đã nhận Offer',
  offer_declined: 'Từ chối Offer',
  withdrawn: 'Đã rút đơn',
  rejected: 'Từ chối',
};

export default function RoleShellNotificationMenu({
  anchorEl,
  onClose,
  notifications,
  loadingNotifs,
  unreadCount,
  markingSeenId,
  onNotifClick
}: RoleShellNotificationMenuProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en-US' : 'vi-VN';

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      PaperProps={{ sx: { mt: 1.5, minWidth: 340, maxWidth: 400, borderRadius: 3, p: 0.5 } }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      <Box sx={{ px: 2, py: 1.5 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          {t('notifications.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {loadingNotifs ? t('notifications.loading') : t('notifications.unreadCount', { count: unreadCount })}
        </Typography>
      </Box>
      <Divider sx={{ my: 0.5 }} />

      {notifications.length === 0 ? (
        <MenuItem disabled dense sx={{ borderRadius: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {loadingNotifs ? t('notifications.loadingList') : t('notifications.noNotifications')}
          </Typography>
        </MenuItem>
      ) : (
        notifications.map((notif) => {
          const isUnread = notif.seen_at == null;
          const isMarking = markingSeenId === notif.id;
          const statusRaw = notif.data?.status ? String(notif.data.status) : '';
          const statusLabel = NOTIF_STATUS_MAP[statusRaw] || (statusRaw ? statusRaw.replaceAll('_', ' ') : '');
          const ts = (() => {
            if (!notif.date_send) return '';
            const d = new Date(notif.date_send);
            return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(locale);
          })();

          return (
            <MenuItem
              key={notif.id}
              onClick={() => onNotifClick(notif)}
              disabled={isMarking}
              dense
              sx={(theme) => ({
                borderRadius: 2,
                alignItems: 'flex-start',
                whiteSpace: 'normal',
                py: 1.25,
                px: 2,
                mb: 0.25,
                bgcolor: isUnread ? alpha(theme.palette.primary.main, 0.06) : 'transparent'
              })}
            >
              <Stack spacing={0.4} sx={{ width: '100%' }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                  <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ flex: 1 }}>
                    {notif.title}
                  </Typography>
                  {isUnread ? (
                    <Chip
                      label={isMarking ? t('notifications.markingBadge') : t('notifications.newBadge')}
                      size="small"
                      color="error"
                      sx={{ height: 18, fontSize: '0.68rem' }}
                    />
                  ) : null}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.45 }}>
                  {notif.body}
                </Typography>
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                  <Typography variant="caption" color="text.secondary">
                    {ts}
                  </Typography>
                  {statusLabel ? (
                    <Chip label={statusLabel} size="small" variant="outlined" sx={{ textTransform: 'capitalize', height: 18 }} />
                  ) : null}
                </Stack>
              </Stack>
            </MenuItem>
          );
        })
      )}
    </Menu>
  );
}
