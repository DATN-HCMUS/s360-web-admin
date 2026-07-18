import { useState } from 'react';
import { Box, Typography, Paper, Chip, IconButton, Stack, Avatar, Menu, MenuItem, Skeleton } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  LocationOn,
  AttachMoney,
  CalendarToday,
  Visibility,
  PeopleAlt,
  CheckCircle,
  MoreVert,
  Edit,
  ContentCopy,
  Delete,
  HourglassEmpty,
  Block,
  DraftsOutlined,
  Payments
} from '@mui/icons-material';

import type { HrJobListItem, HrJobLifecycleStatus } from '../model/types';
import { useTranslation } from 'shared/hooks';
import { isJobPublished } from '../utils/publishDateUtils';
import { normalizeLifecycleStatus, LIFECYCLE_STATUS_META } from '../model/jobLifecycle';
import { formatSalary } from '../utils/formatters';

interface JobCardProps {
  job: HrJobListItem;
  onView: (job: HrJobListItem) => void;
  onEdit: (job: HrJobListItem) => void;
  onDuplicate: (job: HrJobListItem) => void;
  onDelete: (job: HrJobListItem) => void;
}

const JobCard = ({ job, onView, onEdit, onDuplicate, onDelete }: JobCardProps) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const lifecycleStatus = normalizeLifecycleStatus(job.status);
  const published = isJobPublished(job.publishDate);
  const isDeadlineExpired = job.deadline ? new Date(job.deadline).getTime() < Date.now() : false;

  let statusLabel = '';
  let semanticColor: 'success' | 'warning' | 'error' | 'text' = 'text';

  if (lifecycleStatus === 'active') {
    if (isDeadlineExpired) {
      statusLabel = t('job.statusExpired', 'Hết hạn');
      semanticColor = 'error';
    } else if (published) {
      statusLabel = t('job.statusPublished', 'Đang tuyển');
      semanticColor = 'success';
    } else {
      statusLabel = t('job.statusScheduledGeneric', 'Đã lên lịch');
      semanticColor = 'warning';
    }
  } else {
    statusLabel = t('job.jobStatus.' + lifecycleStatus, LIFECYCLE_STATUS_META[lifecycleStatus]?.label ?? lifecycleStatus);
    const colorMap: Record<HrJobLifecycleStatus, 'success' | 'warning' | 'error' | 'text'> = {
      draft: 'text',
      pending_moderation: 'warning',
      hidden_by_report: 'warning',
      active: 'success',
      rejected: 'error',
      closed: 'text',
      deleted: 'error'
    };
    semanticColor = colorMap[lifecycleStatus] ?? 'text';
  }

  const statusColorMap = {
    success: theme.palette.success.main,
    warning: theme.palette.warning.main,
    error: theme.palette.error.main,
    text: theme.palette.text.secondary
  } as const;
  const statusColor = statusColorMap[semanticColor];
  const statusBgColor = alpha(statusColor, 0.14);

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };



  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  const daysLeft = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.2s ease-in-out',
        cursor: 'pointer',
        '&:hover': {
          borderColor: alpha(theme.palette.primary.main, 0.35)
        }
      }}
      onClick={() => onView(job)}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Avatar
          src={job.company?.logoUrl ?? ''}
          variant="rounded"
          imgProps={{ style: { objectFit: 'contain', padding: '4px', backgroundColor: '#fff' } }}
          sx={{
            width: 52,
            height: 52,
            borderRadius: 2.5,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
            fontWeight: 700,
            fontSize: '1.1rem',
            border: '1px solid',
            borderColor: 'divider',
            flexShrink: 0
          }}
        >
          {job.company?.name?.charAt(0)?.toUpperCase() ?? 'J'}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.5 }}>
            <Box sx={{ flex: 1, minWidth: 0, pr: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  mb: 0.25,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  lineHeight: 1.3
                }}
              >
                {job.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.35 }}>
                {job.company?.name ?? '—'}
                {job.jobIndustry?.name ? ` · ${job.jobIndustry.name}` : ''}
                {job.jobFunction?.name ? ` · ${job.jobFunction.name}` : ''}
              </Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
              <Chip
                icon={
                  lifecycleStatus === 'active' && isDeadlineExpired ? (
                    <Block sx={{ fontSize: 16 }} />
                  ) : lifecycleStatus === 'active' && published ? (
                    <CheckCircle sx={{ fontSize: 16 }} />
                  ) : lifecycleStatus === 'pending_moderation' || (lifecycleStatus === 'active' && !published) ? (
                    <HourglassEmpty sx={{ fontSize: 16 }} />
                  ) : lifecycleStatus === 'draft' || lifecycleStatus === 'closed' ? (
                    <DraftsOutlined sx={{ fontSize: 16 }} />
                  ) : (
                    <Block sx={{ fontSize: 16 }} />
                  )
                }
                label={statusLabel}
                size="small"
                sx={{
                  color: statusColor,
                  bgcolor: statusBgColor,
                  fontWeight: 600,
                  fontSize: theme.typography.pxToRem(12),
                  height: 24,
                  '& .MuiChip-icon': { color: statusColor, fontSize: 13 },
                  '& .MuiChip-label': { px: 1 }
                }}
              />
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMenuOpen(e);
                }}
                sx={{ color: 'text.secondary', p: 0.5 }}
              >
                <MoreVert fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={menuAnchorEl}
                open={Boolean(menuAnchorEl)}
                onClose={handleMenuClose}
                onClick={(e) => e.stopPropagation()}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                <MenuItem
                  onClick={() => {
                    handleMenuClose();
                    onView(job);
                  }}
                >
                  <Visibility sx={{ mr: 1, fontSize: 18 }} /> {t('job.viewDetail')}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleMenuClose();
                    onEdit(job);
                  }}
                >
                  <Edit sx={{ mr: 1, fontSize: 18 }} /> {t('job.edit')}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleMenuClose();
                    onDuplicate(job);
                  }}
                >
                  <ContentCopy sx={{ mr: 1, fontSize: 18 }} /> {t('job.duplicate')}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleMenuClose();
                    onDelete(job);
                  }}
                  sx={{ color: 'error.main' }}
                >
                  <Delete sx={{ mr: 1, fontSize: 18 }} /> {t('job.delete')}
                </MenuItem>
              </Menu>
            </Stack>
          </Stack>
          <Stack direction="row" spacing={2} sx={{ mt: 1.25 }} flexWrap="wrap">
            <Stack direction="row" spacing={0.5} alignItems="center">
              <LocationOn sx={{ fontSize: 15, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                {job.location?.province?.name ?? t('jobInfo.unknownLocation')}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Payments sx={{ fontSize: 15, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                {formatSalary(job)}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <CalendarToday
                sx={{
                  fontSize: 13,
                  color: daysLeft < 0 ? 'error.main' : daysLeft <= 3 ? 'warning.main' : 'text.secondary'
                }}
              />
              <Typography
                variant="body2"
                color={daysLeft < 0 ? 'error.main' : daysLeft <= 3 ? 'warning.main' : 'text.secondary'}
                fontWeight={500}
              >
                {daysLeft < 0
                  ? t('jobInfo.expiredDaysAgo', { days: Math.abs(daysLeft) })
                  : daysLeft === 0
                    ? t('jobInfo.expiresToday')
                    : t('jobInfo.expiresInDays', { days: daysLeft, date: formatDate(job.deadline) })}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <PeopleAlt sx={{ fontSize: 14, color: 'primary.main' }} />
              <Typography variant="body2" fontWeight={600} color="primary.main">
                {job.applyCount ?? 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('job.applicants')}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
};

export default JobCard;

export const JobCardSkeleton = () => (
  <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
    <Stack direction="row" spacing={2} alignItems="flex-start">
      <Skeleton variant="rounded" width={52} height={52} sx={{ borderRadius: 2.5, flexShrink: 0 }} />
      <Box sx={{ flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="55%" height={24} />
            <Skeleton variant="text" width="35%" height={16} />
          </Box>
          <Skeleton variant="rounded" width={100} height={24} sx={{ borderRadius: 10 }} />
        </Stack>
        <Stack direction="row" spacing={2} sx={{ mt: 1.25 }}>
          <Skeleton variant="text" width={80} height={20} />
          <Skeleton variant="text" width={80} height={20} />
          <Skeleton variant="text" width={120} height={20} />
          <Skeleton variant="text" width={80} height={20} />
        </Stack>
      </Box>
    </Stack>
  </Paper>
);
