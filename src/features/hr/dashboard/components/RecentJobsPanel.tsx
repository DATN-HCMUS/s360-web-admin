import { Avatar, Box, Button, Chip, Divider, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Add, ArrowForward, CalendarToday, PeopleAlt, WorkOutline } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { DataEmptyState, DataErrorState } from 'shared/ui/components/DataStates';
import { parseApiError } from 'shared/api/error';
import type { HrJobListItem as JobListItem } from 'features/hr/jobs';
import { STATUS_CONFIG, deriveJobStatus, formatDeadline } from '../model/dashboardConstants';
import { useTranslation } from 'react-i18next';

interface RecentJobsPanelProps {
  jobs: JobListItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRefetch: () => void;
  statusStyles: Record<string, { color: string; bgColor: string }>;
}

const RecentJobsPanel = ({ jobs, isLoading, isError, error, onRefetch, statusStyles }: RecentJobsPanelProps) => {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();

  const statusLabelByKey: Record<string, string> = {
    active: t('hr.dashboard.status.active'),
    pending: t('hr.dashboard.status.pending'),
    expired: t('hr.dashboard.status.expired'),
    draft: t('hr.dashboard.status.draft')
  };

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
            {t('hr.dashboard.recentPanel.title')}
          </Typography>
        </Box>
        <Button
          size="small"
          endIcon={<ArrowForward />}
          onClick={() => navigate('/hr/jobs')}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {t('hr.dashboard.recentPanel.viewAll')}
        </Button>
      </Stack>

      {isLoading ? (
        <Stack spacing={0} divider={<Divider />}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Box key={i} sx={{ py: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant="rounded" width={44} height={44} sx={{ borderRadius: 2, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="55%" height={20} />
                <Skeleton variant="text" width="35%" height={16} />
              </Box>
              <Stack alignItems="flex-end" spacing={0.5}>
                <Skeleton variant="rounded" width={90} height={22} sx={{ borderRadius: 10 }} />
                <Skeleton variant="text" width={70} height={14} />
              </Stack>
            </Box>
          ))}
        </Stack>
      ) : isError ? (
        <DataErrorState
          message={parseApiError(error, 'Không thể tải danh sách tin tuyển dụng gần đây.').message}
          action={
            <Button color="inherit" size="small" onClick={onRefetch}>
              Thử lại
            </Button>
          }
          sx={{ p: 0 }}
        />
      ) : jobs.length === 0 ? (
        <DataEmptyState
          title={t('hr.dashboard.statusPanel.emptyTitle')}
          message={t('hr.dashboard.recentPanel.emptyMessage')}
          icon={<WorkOutline fontSize="small" />}
          action={
            <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/hr/jobs')} sx={{ mt: 1 }}>
              {t('hr.dashboard.recentPanel.createFirst')}
            </Button>
          }
          sx={{ py: 5 }}
        />
      ) : (
        <Stack divider={<Divider />} spacing={0}>
          {jobs.map((job) => {
            const statusKey = deriveJobStatus(job);
            const cfg = STATUS_CONFIG[statusKey];
            const statusStyle = statusStyles[statusKey];
            return (
              <Box
                key={job.id}
                onClick={() => navigate(`/hr/jobs/${job.id}`)}
                sx={{
                  py: 1.75,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  cursor: 'pointer',
                  borderRadius: 2,
                  px: 1,
                  mx: -1,
                  transition: 'background-color 0.15s',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                <Avatar
                  src={job.company?.logoUrl ?? ''}
                  variant="rounded"
                  imgProps={{ style: { objectFit: 'contain', padding: '4px', backgroundColor: '#fff' } }}
                  sx={{
                    width: 44,
                    height: 44,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    borderRadius: 2,
                    fontWeight: 700,
                    flexShrink: 0
                  }}
                >
                  {job.company?.name?.charAt(0)?.toUpperCase() ?? 'J'}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={600} noWrap>
                    {job.title}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.25 }} flexWrap="wrap">
                    {job.company?.name && (
                      <Typography variant="caption" color="text.secondary">
                        {job.company.name}
                      </Typography>
                    )}
                    {job.location?.province?.name && (
                      <>
                        <Typography variant="caption" color="text.disabled">
                          ·
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {job.location.province.name}
                        </Typography>
                      </>
                    )}
                  </Stack>
                </Box>
                <Stack alignItems="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
                  <Chip
                    label={statusLabelByKey[statusKey] ?? cfg.label}
                    size="small"
                    sx={{
                      color: statusStyle.color,
                      bgcolor: alpha(statusStyle.color, 0.1),
                      fontWeight: 600,
                      fontSize: '0.7rem',
                      height: 22,
                      '& .MuiChip-label': { px: 1.25 }
                    }}
                  />
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <CalendarToday sx={{ fontSize: 11, color: 'text.disabled' }} />
                    <Typography variant="caption" color="text.secondary">
                      {new Date(job.deadline).toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <PeopleAlt sx={{ fontSize: 11, color: 'text.disabled' }} />
                    <Typography variant="caption" color="text.secondary">{t('hr.dashboard.recentPanel.candidatesCount', { count: job.applyCount ?? 0 })}</Typography>
                  </Stack>
                </Stack>
              </Box>
            );
          })}
        </Stack>
      )}
    </Paper>
  );
};

export default RecentJobsPanel;
