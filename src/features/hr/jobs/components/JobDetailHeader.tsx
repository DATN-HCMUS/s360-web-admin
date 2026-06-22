import { Avatar, Box, Button, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  ArrowBack,
  AttachMoney,
  CalendarToday,
  CheckCircle,
  ContentCopy,
  Delete,
  Edit,
  HourglassEmpty,
  LocationOn,
  Publish,
  SyncAlt
} from '@mui/icons-material';
import type { HrJobDetail } from '../model/types';
import { formatDate, formatSalary } from '../utils/formatters';
import { getPublishStatusState } from '../utils/publishDateUtils';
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

  const statusStyleMap = {
    success: { color: theme.palette.success.main, bgColor: alpha(theme.palette.success.main, 0.14) },
    warning: { color: theme.palette.warning.main, bgColor: alpha(theme.palette.warning.main, 0.14) },
    error: { color: theme.palette.error.main, bgColor: alpha(theme.palette.error.main, 0.14) },
    text: { color: theme.palette.text.secondary, bgColor: alpha(theme.palette.text.secondary, 0.12) }
  } as const;
  const publishStatus = getPublishStatusState(job.publishDate);
  const statusStyle = statusStyleMap[publishStatus.color] ?? statusStyleMap.text;

  return (
    <>
      <Button startIcon={<ArrowBack />} onClick={onBack} sx={{ mb: 3, textTransform: 'none', color: 'text.secondary', fontWeight: 500 }}>
        Quay lại danh sách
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
            sx={{ width: 64, height: 64, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
          >
            {job.company?.name?.charAt(0) ?? 'C'}
          </Avatar>

          <Box sx={{ flex: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
              <Typography variant="h3" fontWeight={700}>
                {job.title}
              </Typography>
              <Chip
                icon={publishStatus.published ? <CheckCircle sx={{ fontSize: 14 }} /> : <HourglassEmpty sx={{ fontSize: 14 }} />}
                label={publishStatus.label}
                size="small"
                sx={{
                  color: statusStyle.color,
                  bgcolor: statusStyle.bgColor,
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  '& .MuiChip-icon': { color: statusStyle.color }
                }}
              />
              <Chip label={`Trạng thái: ${lifecycleStatusLabel}`} size="small" color={lifecycleStatusColor} variant="outlined" />
            </Stack>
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
                  {job.location?.province?.name ?? 'Không xác định'}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <AttachMoney sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {formatSalary(job)}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <CalendarToday sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="body2" color={daysUntilDeadline < 7 ? 'error.main' : 'text.secondary'}>
                  Hết hạn: {formatDate(job.deadline)}
                  {daysUntilDeadline > 0 && daysUntilDeadline <= 30 && ` (còn ${daysUntilDeadline} ngày)`}
                  {daysUntilDeadline <= 0 && ' (đã hết hạn)'}
                </Typography>
              </Stack>
            </Stack>
          </Box>

          <Stack direction="row" spacing={1} flexShrink={0} flexWrap="wrap">
            <Button
              variant="outlined"
              startIcon={<Publish />}
              onClick={onPublishNow}
              disabled={!canPublishNow || isPublishingNow}
              sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600 }}
            >
              {isPublishingNow ? 'Đang đăng...' : 'Đăng ngay'}
            </Button>
            <Button
              variant="contained"
              startIcon={<SyncAlt />}
              onClick={onOpenLifecycleDialog}
              disabled={isUpdatingStatus || !canUpdateLifecycle}
              sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600 }}
            >
              {isUpdatingStatus ? 'Đang cập nhật...' : 'Cập nhật trạng thái'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<Edit />}
              onClick={onEdit}
              sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600 }}
            >
              Chỉnh sửa
            </Button>
            <Tooltip title={t('jobs.duplicate')}>
              <IconButton
                onClick={onDuplicate}
                disabled={isDuplicating}
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
              >
                <ContentCopy fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('jobs.deletePost')}>
              <IconButton
                onClick={onDelete}
                disabled={isDeleting}
                color="error"
                sx={{ border: '1px solid', borderColor: 'error.main', borderRadius: 2 }}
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
