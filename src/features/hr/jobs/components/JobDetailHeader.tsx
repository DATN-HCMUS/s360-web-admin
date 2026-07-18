import { Avatar, Box, Button, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  ArrowBack,
  CalendarToday,
  CheckCircle,
  ContentCopy,
  Delete,
  Edit,
  HourglassEmpty,
  LocationOn,
  Publish,
  SyncAlt,
  Payments,
  Block,
  DraftsOutlined
} from '@mui/icons-material';
import type { HrJobDetail, HrJobLifecycleStatus } from '../model/types';
import { formatDate, formatSalary } from '../utils/formatters';
import { isJobPublished } from '../utils/publishDateUtils';
import { normalizeLifecycleStatus, LIFECYCLE_STATUS_META } from '../model/jobLifecycle';
import { useTranslation } from 'react-i18next';

interface JobDetailHeaderProps {
  job: HrJobDetail;
  daysUntilDeadline: number;
  onBack: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onOpenLifecycleDialog: () => void;
  onPublishNow?: () => void;
  isDuplicating: boolean;
  isDeleting: boolean;
  isUpdatingStatus: boolean;
  isPublishingNow?: boolean;
  canUpdateLifecycle: boolean;
  canPublishNow?: boolean;
  lifecycleStatusLabel: string;
  lifecycleStatusColor: 'default' | 'success' | 'warning' | 'error';
}

export default function JobDetailHeader({
  job,
  daysUntilDeadline,
  onBack,
  onEdit,
  onDuplicate,
  onDelete,
  onOpenLifecycleDialog,
  onPublishNow,
  isDuplicating,
  isDeleting,
  isUpdatingStatus,
  isPublishingNow = false,
  canUpdateLifecycle,
  canPublishNow = false,
  lifecycleStatusLabel,
  lifecycleStatusColor
}: JobDetailHeaderProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  const currentStatus = job.status ? normalizeLifecycleStatus(job.status) : 'draft';
  const published = isJobPublished(job.publishDate);
  const isDeadlineExpired = job.deadline ? new Date(job.deadline).getTime() < Date.now() : false;

  let statusLabel = '';
  let statusColor: 'default' | 'success' | 'warning' | 'error' | 'info' = 'default';
  let statusIcon: React.ReactNode = null;

  if (currentStatus === 'active') {
    if (isDeadlineExpired) {
      statusLabel = t('job.statusExpired', 'Hết hạn');
      statusColor = 'error';
      statusIcon = <Block sx={{ fontSize: 14 }} />;
    } else if (published) {
      statusLabel = t('job.jobStatus.active', 'Đang tuyển');
      statusColor = 'success';
      statusIcon = <CheckCircle sx={{ fontSize: 14 }} />;
    } else {
      statusLabel = t('job.statusScheduledGeneric', 'Đã lên lịch');
      statusColor = 'warning';
      statusIcon = <HourglassEmpty sx={{ fontSize: 14 }} />;
    }
  } else {
    statusLabel = t('job.jobStatus.' + currentStatus, LIFECYCLE_STATUS_META[currentStatus]?.label ?? currentStatus);
    const colorMap: Record<HrJobLifecycleStatus, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
      draft: 'default',
      pending_moderation: 'warning',
      hidden_by_report: 'warning',
      active: 'success',
      rejected: 'error',
      closed: 'default',
      deleted: 'error'
    };
    statusColor = colorMap[currentStatus] ?? 'default';

    if (currentStatus === 'pending_moderation' || currentStatus === 'hidden_by_report') {
      statusIcon = <HourglassEmpty sx={{ fontSize: 14 }} />;
    } else if (currentStatus === 'draft' || currentStatus === 'closed') {
      statusIcon = <DraftsOutlined sx={{ fontSize: 14 }} />;
    } else {
      statusIcon = <Block sx={{ fontSize: 14 }} />;
    }
  }

  return (
    <>
      <Button startIcon={<ArrowBack />} onClick={onBack} sx={{ mb: 3, textTransform: 'none', color: 'text.secondary', fontWeight: 500 }}>
        {t('hr.jobDetail.backList', 'Quay lại danh sách')}
      </Button>

      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.04)} 0%, ${alpha(theme.palette.primary.main, 0.01)} 100%)`
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
          <Avatar
            src={job.company?.logoUrl}
            alt={job.company?.name}
            variant="rounded"
            imgProps={{ style: { objectFit: 'contain', padding: '6px', backgroundColor: '#fff' } }}
            sx={{ width: 64, height: 64, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
          >
            {job.company?.name?.charAt(0) ?? 'C'}
          </Avatar>

          <Box sx={{ flex: 1 }}>
            <Typography variant="h3" fontWeight={700} sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              {job.title}
              <Chip
                icon={statusIcon ?? undefined}
                label={`${t('job.statusLabel', 'Trạng thái')}: ${statusLabel}`}
                size="small"
                color={statusColor}
                variant="outlined"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  display: 'inline-flex',
                  '& .MuiChip-icon': { color: 'inherit' }
                }}
              />
            </Typography>
            <Typography component="div" variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
              {job.company?.name}
              {job.company?.isVerified && (
                <Chip
                  label={t('fields.verified')}
                  size="small"
                  icon={<CheckCircle sx={{ fontSize: '12px !important' }} />}
                  sx={{
                    ml: 1,
                    color: 'primary.main',
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    height: 20,
                    '& .MuiChip-icon': { color: 'primary.main' }
                  }}
                />
              )}
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mt: 1 }} flexWrap="wrap">
              <Stack direction="row" spacing={0.5} alignItems="center">
                <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {job.location?.province?.name ?? t('job.unknownLocation', 'Không xác định')}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Payments sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {formatSalary(job)}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <CalendarToday sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="body2" color={daysUntilDeadline < 7 ? 'error.main' : 'text.secondary'}>
                  {t('job.deadlineLabel', 'Hết hạn')}: {formatDate(job.deadline)}
                  {daysUntilDeadline > 0 && daysUntilDeadline <= 30 && ` (${t('job.daysLeftLabel', 'còn {{days}} ngày', { days: daysUntilDeadline })})`}
                  {daysUntilDeadline <= 0 && ` (${t('job.expiredLabel', 'đã hết hạn')})`}
                </Typography>
              </Stack>
            </Stack>
          </Box>

          <Stack direction="row" spacing={1} flexShrink={0} alignItems="center">
            {canPublishNow && (
              <Tooltip title={isPublishingNow ? t('job.publishingNow', 'Đang đăng...') : t('job.publishNow', 'Đăng ngay')}>
                <IconButton
                  onClick={onPublishNow}
                  disabled={isPublishingNow}
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    borderRadius: 2,
                    p: 1.25,
                    '&:hover': { bgcolor: 'primary.dark' },
                    '&.Mui-disabled': { bgcolor: 'action.disabledBackground', color: 'action.disabled' }
                  }}
                >
                  <Publish fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {canUpdateLifecycle && (
              <Tooltip title={isUpdatingStatus ? t('job.updatingStatus', 'Đang cập nhật...') : t('job.updateStatus', 'Cập nhật trạng thái')}>
                <IconButton
                  onClick={onOpenLifecycleDialog}
                  disabled={isUpdatingStatus}
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    borderRadius: 2,
                    p: 1.25,
                    '&:hover': { bgcolor: 'primary.dark' },
                    '&.Mui-disabled': { bgcolor: 'action.disabledBackground', color: 'action.disabled' }
                  }}
                >
                  <SyncAlt fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title={t('job.edit', 'Chỉnh sửa')}>
              <IconButton
                onClick={onEdit}
                sx={{
                  border: '1px solid',
                  borderColor: 'primary.main',
                  color: 'primary.main',
                  borderRadius: 2,
                  p: 1.25,
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) }
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('job.duplicate', 'Nhân bản')}>
              <IconButton
                onClick={onDuplicate}
                disabled={isDuplicating}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  color: 'text.secondary',
                  borderRadius: 2,
                  p: 1.25,
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                <ContentCopy fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('job.delete', 'Xóa')}>
              <IconButton
                onClick={onDelete}
                disabled={isDeleting}
                sx={{
                  border: '1px solid',
                  borderColor: 'error.main',
                  color: 'error.main',
                  borderRadius: 2,
                  p: 1.25,
                  '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.04) }
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>
    </>
  );
}
