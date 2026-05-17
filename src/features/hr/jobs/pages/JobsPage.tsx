import { useState, useCallback, useMemo, useEffect } from 'react';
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
  Snackbar,
  Alert,
  type SelectChangeEvent
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Search, Tune, CheckCircle, HourglassEmpty, Block, DraftsOutlined, WorkOutline, Add } from '@mui/icons-material';

import type { HrJobFilterParams, HrJobListItem, HrJobStatus } from '../model/types';
import { useJobs, useJobStatusCounts, useDeleteJob, useDuplicateJob, useCreateJob } from 'features/hr/jobs';
import { useTranslation } from 'shared/hooks';
import { parseApiError } from 'shared/api/error';
import { datetimeLocalToISO } from '../utils/publishDateUtils';

import CreateJobDialog, { type CreateJobFormData } from '../components/CreateJobDialog';
import JobCard, { JobCardSkeleton } from '../components/JobCard';
import JobDeleteDialog from '../components/JobDeleteDialog';
import StatusTab from '../components/StatusTab';

// ==============================|| JOBS PAGE ||============================== //

const Jobs = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  const [statusFilter, setStatusFilter] = useState<HrJobStatus | 'all'>('all');
  const [selectedStatusTab, setSelectedStatusTab] = useState<HrJobStatus | 'all'>('all');

  // Dialog state
  const [jobToDelete, setJobToDelete] = useState<HrJobListItem | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createFormErrors, setCreateFormErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});

  // Snackbar state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });
  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity }), []);

  // API filter params
  const filterParams: HrJobFilterParams = {
    page: 1,
    limit: 20,
    search: debouncedSearch || undefined,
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
  const handleStatusTabChange = useCallback((status: HrJobStatus | 'all') => {
    setSelectedStatusTab(status);
    setStatusFilter(status);
  }, []);

  const handleStatusFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value as HrJobStatus | 'all';
    setStatusFilter(value);
    setSelectedStatusTab(value);
  };

  const handleViewJob = useCallback(
    (job: HrJobListItem) => {
      navigate(`/hr/jobs/${job.id}`);
    },
    [navigate]
  );

  const handleEditJob = useCallback(
    (job: HrJobListItem) => {
      navigate(`/hr/jobs/${job.id}/edit`);
    },
    [navigate]
  );

  const handleDuplicateJob = useCallback(
    (job: HrJobListItem) => {
      duplicateJobMutation.mutate(job.id);
    },
    [duplicateJobMutation]
  );

  const handleDeleteClick = useCallback((job: HrJobListItem) => {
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
        // address: formData.address || undefined,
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
        deadline: formData.deadline,
        publishDate: formData.publishDate ? datetimeLocalToISO(formData.publishDate) : undefined
      };
      setCreateFormErrors({});
      createJobMutation.mutate(payload as Parameters<typeof createJobMutation.mutate>[0], {
        onSuccess: () => {
          setCreateDialogOpen(false);
          showSnackbar(t('createJob.notify.success'), 'success');
        },
        onError: (err: unknown) => {
          const parsed = parseApiError(err, t('createJob.notify.errorDefault'));

          // Keep only keys that are valid CreateJobFormData fields.
          const mappedFieldErrors: Partial<Record<keyof CreateJobFormData, string>> = {};
          const formKeys: Array<keyof CreateJobFormData> = [
            'company',
            'title',
            'jobIndustryId',
            'jobFunctionId',
            'jobExperienceLevelId',
            'jobType',
            'address',
            'provinceId',
            'salaryMin',
            'salaryMax',
            'currencyId',
            'description',
            'requirements',
            'benefits',
            'applicationMethod',
            'applicationUrl',
            'applicationEmail',
            'deadline',
            'publishDate'
          ];

          formKeys.forEach((key) => {
            const message = parsed.fieldErrors[key];
            if (message) mappedFieldErrors[key] = message;
          });

          setCreateFormErrors(mappedFieldErrors);
          showSnackbar(`${t('createJob.notify.errorPrefix')}${parsed.message}`, 'error');
          setCreateDialogOpen(true);
        }
      });
    },
    [createJobMutation, showSnackbar, t]
  );

  // ── Status tabs config ──────────────────────────────────────────────────
  const statusTabs: { key: HrJobStatus | 'all'; label: string; color?: string; icon?: React.ReactNode }[] = useMemo(
    () => [
      { key: 'all', label: t('job.all'), color: theme.palette.primary.main, icon: <WorkOutline sx={{ fontSize: 16 }} /> },
      { key: 'active', label: t('job.active'), color: theme.palette.success.main, icon: <CheckCircle sx={{ fontSize: 16 }} /> },
      { key: 'pending', label: t('job.pending'), color: theme.palette.warning.main, icon: <HourglassEmpty sx={{ fontSize: 16 }} /> },
      { key: 'expired', label: t('job.expired'), color: theme.palette.error.main, icon: <Block sx={{ fontSize: 16 }} /> },
      { key: 'draft', label: t('job.draft'), color: theme.palette.text.secondary, icon: <DraftsOutlined sx={{ fontSize: 16 }} /> }
    ],
    [
      t,
      theme.palette.error.main,
      theme.palette.primary.main,
      theme.palette.success.main,
      theme.palette.text.secondary,
      theme.palette.warning.main
    ]
  );

  return (
    <Box>
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            {t('job.title')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t('job.manageJobsSubtitle')}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setCreateDialogOpen(true)} sx={{ whiteSpace: 'nowrap' }}>
          {t('job.createNew')}
        </Button>
      </Stack>

      {/* ── Search & Filters ────────────────────────────────────────────── */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        {/* Search Input */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            px: 2,
            py: 0.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            '&:focus-within': {
              borderColor: 'primary.main',
              boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.15)}`
            }
          }}
        >
          <Search sx={{ color: 'text.secondary', mr: 1 }} />
          <InputBase
            fullWidth
            placeholder={t('job.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ fontSize: '0.95rem' }}
          />
        </Paper>

        {/* Status Filter Dropdown */}
        <Select
          value={statusFilter}
          onChange={handleStatusFilterChange}
          size="small"
          displayEmpty
          sx={{
            minWidth: 180,
            borderRadius: 2,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'divider'
            }
          }}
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
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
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
      <Stack direction="row" spacing={2} sx={{ mb: 3, overflowX: 'auto', pb: 0.5 }}>
        {isLoadingCounts
          ? statusTabs.map((tab) => (
              <Skeleton key={tab.key} variant="rounded" sx={{ flex: 1, minWidth: 140, height: 80, borderRadius: 3 }} />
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
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center'
            }}
          >
            <Typography variant="h5" color="text.secondary" gutterBottom>
              {t('job.noJobsFound')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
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
      <CreateJobDialog
        open={createDialogOpen}
        onClose={() => {
          setCreateDialogOpen(false);
          setCreateFormErrors({});
        }}
        onSubmit={handleCreateJob}
        serverErrors={createFormErrors}
      />

      {/* ── Delete Confirmation Dialog ──────────────────────────────────── */}
      <JobDeleteDialog
        open={deleteDialogOpen}
        jobTitle={jobToDelete?.title}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />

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
