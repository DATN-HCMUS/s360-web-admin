import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  InputBase,
  Select,
  MenuItem,
  Button,
  Stack,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
  type SelectChangeEvent
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Search, Tune, CheckCircle, HourglassEmpty, Block, DraftsOutlined, WorkOutline, Add } from '@mui/icons-material';

import type { JobListItem, JobStatus, JobFilterParams } from 'types';
import { useJobs, useJobStatusCounts, useDeleteJob, useDuplicateJob, useCreateJob } from 'services/jobService';
import { useTranslation } from 'hooks/useTranslation';

import CreateJobDialog, { type CreateJobFormData } from './components/CreateJobDialog';
import JobCard, { JobCardSkeleton } from './components/JobCard';
import StatusTab from './components/StatusTab';

// ==============================|| JOBS PAGE ||============================== //

const Jobs = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const ui = {
    sectionGap: 3,
    cardRadius: 3,
    controlRadius: 2
  } as const;

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [selectedStatusTab, setSelectedStatusTab] = useState<JobStatus | 'all'>('all');

  // Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobListItem | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });
  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity }), []);

  // API filter params
  const filterParams: JobFilterParams = {
    page: 1,
    limit: 20,
    search: searchQuery || undefined,
    status: selectedStatusTab !== 'all' ? selectedStatusTab : undefined
  };

  // ── API hooks ────────────────────────────────────────────────────────────
  const { data: jobsData, isLoading: isLoadingJobs } = useJobs(filterParams);
  const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();
  const createJobMutation = useCreateJob();

  const jobs = jobsData?.jobs ?? [];

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleStatusTabChange = useCallback((status: JobStatus | 'all') => {
    setSelectedStatusTab(status);
    setStatusFilter(status);
  }, []);

  const handleStatusFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value as JobStatus | 'all';
    setStatusFilter(value);
    setSelectedStatusTab(value);
  };

  const handleViewJob = useCallback(
    (job: JobListItem) => {
      navigate(`/hr/jobs/${job.id}`);
    },
    [navigate]
  );

  const handleEditJob = useCallback((job: JobListItem) => {
    // TODO: Navigate to job edit page
    console.log('Edit job:', job.id);
  }, []);

  const handleDuplicateJob = useCallback(
    (job: JobListItem) => {
      duplicateJobMutation.mutate(job.id);
    },
    [duplicateJobMutation]
  );

  const handleDeleteClick = useCallback((job: JobListItem) => {
    setJobToDelete(job);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (jobToDelete) {
      deleteJobMutation.mutate(jobToDelete.id);
    }
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, [jobToDelete, deleteJobMutation]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, []);

  const handleCreateJob = useCallback(
    (formData: CreateJobFormData) => {
      // Build a clean payload — omit empty optional strings so @IsUrl/@IsEmail don't reject them
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const payload: Record<string, any> = {
        company: formData.company || undefined,
        title: formData.title,
        jobIndustryId: formData.jobIndustryId,
        jobFunctionId: formData.jobFunctionId,
        jobExperienceLevelId: formData.jobExperienceLevelId,
        jobType: formData.jobType,
        address: formData.address || undefined,
        provinceId: formData.provinceId,
        salaryMin: Number(formData.salaryMin),
        salaryMax: Number(formData.salaryMax),
        currencyId: formData.currencyId,
        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits,
        applicationMethod: formData.applicationMethod,
        applicationUrl: formData.applicationUrl || undefined,
        applicationEmail: formData.applicationEmail || undefined,
        deadline: formData.deadline
      };
      setCreateDialogOpen(false);
      createJobMutation.mutate(payload as Parameters<typeof createJobMutation.mutate>[0], {
        onSuccess: () => {
          showSnackbar(t('createJob.notify.success'), 'success');
        },
        onError: (err: unknown) => {
          const error = err as { response?: { data?: { errors?: Array<{ message: string }>; message?: string } } };
          const responseErrors = error?.response?.data?.errors;
          if (Array.isArray(responseErrors) && responseErrors.length > 0) {
            const detail = responseErrors.map((e) => e.message).join(' • ');
            showSnackbar(`${t('createJob.notify.errorPrefix')}${detail}`, 'error');
          } else {
            const message = error?.response?.data?.message ?? t('createJob.notify.errorDefault');
            showSnackbar(message, 'error');
          }
        }
      });
    },
    [createJobMutation, showSnackbar, t]
  );

  // ── Status tabs config ──────────────────────────────────────────────────
  const statusTabs: { key: JobStatus | 'all'; label: string; color?: string; icon?: React.ReactNode }[] = [
    { key: 'all', label: t('job.all'), color: theme.palette.primary.main, icon: <WorkOutline sx={{ fontSize: 16 }} /> },
    { key: 'active', label: t('job.active'), color: theme.palette.success.main, icon: <CheckCircle sx={{ fontSize: 16 }} /> },
    { key: 'pending', label: t('job.pending'), color: theme.palette.warning.main, icon: <HourglassEmpty sx={{ fontSize: 16 }} /> },
    { key: 'expired', label: t('job.expired'), color: theme.palette.error.main, icon: <Block sx={{ fontSize: 16 }} /> },
    { key: 'draft', label: t('job.draft'), color: theme.palette.text.secondary, icon: <DraftsOutlined sx={{ fontSize: 16 }} /> }
  ];

  return (
    <Box>
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: ui.sectionGap }}>
        <Box>
          <Typography variant="h2" sx={{ lineHeight: 1.25 }}>
            {t('job.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            {t('job.manageJobsSubtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          {t('job.createNew')}
        </Button>
      </Stack>

      {/* ── Search & Filters ────────────────────────────────────────────── */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: ui.sectionGap }}>
        {/* Search Input */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            px: 2,
            py: 0.5,
            borderRadius: ui.controlRadius,
            border: '1px solid',
            borderColor: 'divider',
            '&:focus-within': {
              borderColor: 'primary.main'
            }
          }}
        >
          <Search sx={{ color: 'text.secondary', mr: 1 }} />
          <InputBase
            fullWidth
            placeholder={t('job.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Paper>

        {/* Status Filter Dropdown */}
        <Select
          value={statusFilter}
          onChange={handleStatusFilterChange}
          size="small"
          displayEmpty
          MenuProps={{
            PaperProps: {
              sx: (theme) => ({
                ...(theme.palette.mode === 'dark'
                  ? {
                      bgcolor: alpha(theme.palette.background.paper, 0.92),
                      borderColor: alpha(theme.palette.common.white, 0.16)
                    }
                  : {
                      bgcolor: alpha(theme.palette.background.paper, 0.98),
                      borderColor: alpha(theme.palette.common.black, 0.08)
                    }),
                mt: 1,
                borderRadius: 2,
                backdropFilter: 'blur(14px) saturate(140%)',
                WebkitBackdropFilter: 'blur(14px) saturate(140%)',
                border: '1px solid',
                '& .MuiMenuItem-root': {
                  color: 'text.primary',
                  borderRadius: 1.5,
                  mx: 0.5,
                  my: 0.25
                },
                '& .MuiMenuItem-root:hover': {
                  bgcolor:
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.primary.main, 0.18)
                      : alpha(theme.palette.primary.main, 0.08)
                },
                '& .MuiMenuItem-root.Mui-selected': {
                  bgcolor:
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.primary.main, 0.24)
                      : alpha(theme.palette.primary.main, 0.14)
                },
                '& .MuiMenuItem-root.Mui-selected:hover': {
                  bgcolor:
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.primary.main, 0.3)
                      : alpha(theme.palette.primary.main, 0.18)
                }
              })
            }
          }}
          sx={(theme) => ({
            minWidth: 180,
            borderRadius: ui.controlRadius,
            bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.72) : 'background.paper',
            color: 'text.primary',
            '& .MuiSelect-icon': {
              color: 'text.secondary'
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'divider'
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.text.secondary
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: 'primary.main'
            }
          })}
        >
          <MenuItem value="all">{t('job.allStatuses')}</MenuItem>
          <MenuItem value="active">{t('job.active')}</MenuItem>
          <MenuItem value="pending">{t('job.pending')}</MenuItem>
          <MenuItem value="expired">{t('job.expired')}</MenuItem>
          <MenuItem value="draft">{t('job.draft')}</MenuItem>
        </Select>

        {/* Advanced Filter Button */}
        <Button
          variant="outlined"
          startIcon={<Tune />}
          sx={{
            borderColor: 'divider',
            color: 'text.primary',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: alpha(theme.palette.primary.main, 0.04)
            }
          }}
        >
          {t('job.advancedFilter')}
        </Button>
      </Stack>

      {/* ── Status Summary Tabs ─────────────────────────────────────────── */}
      <Stack direction="row" spacing={2} sx={{ mb: ui.sectionGap, overflowX: 'auto', pb: 0.5 }}>
        {isLoadingCounts
          ? statusTabs.map((tab) => (
              <Skeleton key={tab.key} variant="rounded" sx={{ flex: 1, minWidth: 140, height: 84, borderRadius: ui.cardRadius }} />
            ))
          : statusTabs.map((tab) => (
              <StatusTab
                key={tab.key}
                count={statusCounts?.[tab.key] ?? 0}
                label={tab.label}
                selected={selectedStatusTab === tab.key}
                onClick={() => handleStatusTabChange(tab.key)}
                color={tab.color}
                icon={tab.icon}
              />
            ))}
      </Stack>

      {/* ── Job List ────────────────────────────────────────────────────── */}
      <Stack spacing={2}>
        {isLoadingJobs ? (
          // Loading skeletons
          Array.from({ length: 3 }).map((_, index) => <JobCardSkeleton key={index} />)
        ) : jobs.length === 0 ? (
          // Empty state
          <Paper
            elevation={0}
            sx={{
              p: 6,
              borderRadius: ui.cardRadius,
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center'
            }}
          >
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {t('job.noJobsFound')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {searchQuery ? `${t('job.noSearchResults')} "${searchQuery}"` : t('job.noJobsInCategory')}
            </Typography>
          </Paper>
        ) : (
          // Job cards
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onView={handleViewJob}
              onEdit={handleEditJob}
              onDuplicate={handleDuplicateJob}
              onDelete={handleDeleteClick}
            />
          ))
        )}
      </Stack>

      {/* ── Create Job Dialog ──────────────────────────────────────────── */}
      <CreateJobDialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} onSubmit={handleCreateJob} />

      {/* ── Delete Confirmation Dialog ──────────────────────────────────── */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} PaperProps={{ sx: { borderRadius: ui.cardRadius, minWidth: { xs: 320, sm: 420 } } }}>
        <DialogTitle>{t('job.confirmDelete')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('job.confirmDeleteMessage')} <strong>{jobToDelete?.title}</strong>
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleDeleteCancel}>
            {t('job.cancel')}
          </Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">
            {t('job.delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar Notifications ──────────────────────────────────────── */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Jobs;
