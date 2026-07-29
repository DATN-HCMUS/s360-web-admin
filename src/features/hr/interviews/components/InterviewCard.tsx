import { useTranslation } from 'react-i18next';
import { Alert, Card, CardContent, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { CalendarToday, CheckCircleOutline, DeleteOutline, EditOutlined, PersonOutline, Place, VideoCall, VisibilityOutlined, WorkOutline } from '@mui/icons-material';
import { formatTimeRange, statusColorMap, statusLabelMap } from '../model/interviewHelpers';
import type { InterviewItem } from '../model/types';

interface InterviewCardProps {
  item: InterviewItem;
  onEdit: (item: InterviewItem) => void;
  onDelete: (id: string) => void;
  onComplete: (id: string) => void;
}

export default function InterviewCard({ item, onEdit, onDelete, onComplete }: InterviewCardProps) {
  const { t } = useTranslation();
  const statusLabel = t(`hr.interviews.status.${item.status}`, statusLabelMap[item.status] ?? item.status);
  const locationType = item.locationType ?? item.mode;
  const locationDetail = item.locationDetail || item.meetingUrl || item.location;
  const isTerminal = item.status === 'completed' || item.status === 'canceled';

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
          <Stack direction="row" spacing={1} alignItems="center">
            <CalendarToday sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography fontWeight={600}>{formatTimeRange(item.startAt, item.endAt)}</Typography>
            <Chip label={statusLabel} size="small" color={statusColorMap[item.status]} />
          </Stack>
          <Stack direction="row" spacing={1}>
            <Tooltip title={t('hr.interviews.card.tooltipView', 'Xem chi tiết')}>
              <IconButton size="small" color="info" onClick={() => onEdit(item)}>
                <VisibilityOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
            {!isTerminal && (
              <>
                <Tooltip title={t('hr.interviews.card.tooltipEdit', 'Chỉnh sửa lịch')}>
                  <IconButton size="small" color="primary" onClick={() => onEdit(item)}>
                    <EditOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
                {item.status === 'confirmed' && (
                  <Tooltip title={t('hr.interviews.card.tooltipComplete', 'Đánh dấu hoàn thành')}>
                    <IconButton size="small" color="success" onClick={() => onComplete(item.id)}>
                      <CheckCircleOutline fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title={t('hr.interviews.card.tooltipDelete', 'Xóa lịch')}>
                  <IconButton size="small" color="error" onClick={() => onDelete(item.id)}>
                    <DeleteOutline fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Stack>
        </Stack>

        <Typography variant="h6" mb={1}>
          {item.title}
        </Typography>

        <Stack spacing={0.8}>
          {item.job && (
            <Stack direction="row" spacing={1} alignItems="center">
              <WorkOutline sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                {item.job.title}
              </Typography>
            </Stack>
          )}

          {item.candidate ? (
            <Stack direction="row" spacing={1} alignItems="center">
              <PersonOutline sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography color="primary.main" fontWeight={600}>
                {item.candidate.fullName || item.candidate.email || t('hr.interviews.card.candidate', 'Ứng viên')}
              </Typography>
            </Stack>
          ) : (
            <Chip
              label={t('hr.interviews.card.slotEmpty', 'Slot trống')}
              size="small"
              variant="outlined"
              color="success"
              sx={{ width: 'fit-content' }}
            />
          )}

          {locationType === 'online' ? (
            <Stack direction="row" spacing={1} alignItems="center">
              <VideoCall sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {locationDetail || t('hr.interviews.card.onlineMeeting', 'Online meeting')}
              </Typography>
            </Stack>
          ) : (
            <Stack direction="row" spacing={1} alignItems="center">
              <Place sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {locationDetail || t('hr.interviews.card.locationNotSet', 'Chưa cập nhật địa điểm')}
              </Typography>
            </Stack>
          )}

          {item.status === 'reschedule_requested' && (
            <Alert severity="warning" sx={{ mt: 1, borderRadius: 2 }}>
              <strong>Ứng viên yêu cầu đổi lịch.</strong>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                <li>Nếu có thể bố trí lại: nhấn <strong>Chỉnh sửa</strong> → cập nhật thời gian mới → lịch sẽ tự chuyển về "Chờ xác nhận".</li>
                <li>Nếu không thể bố trí: nhấn <strong>Chỉnh sửa</strong> → đổi trạng thái sang <strong>Đã hủy</strong> → ứng viên sẽ được thông báo.</li>
              </ul>
            </Alert>
          )}

          {item.note && (
            <Alert severity="info" icon={false} sx={{ mt: 1 }}>
              {item.note}
            </Alert>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
