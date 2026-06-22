import { useState, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Button, Snackbar, type SelectChangeEvent } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Add } from '@mui/icons-material';

import type { HrJobFilterParams, HrJobListItem, HrJobStatus } from '../model/types';
import { useJobs, useJobStatusCounts, useDeleteJob, useDuplicateJob, useCreateJob } from 'features/hr/jobs';
import { useTranslation } from 'shared/hooks';
import { useDebouncedValue } from 'shared/hooks';
import { parseApiError } from 'shared/api/error';
import { datetimeLocalToISO } from '../utils/publishDateUtils';

import CreateJobDialog, { type CreateJobFormData } from '../components/CreateJobDialog';
import JobDeleteDialog from '../components/JobDeleteDialog';
import { buildStatusTabs } from '../constants/statusTabs';
import JobsStatusTabs from '../components/JobsStatusTabs';
import JobsListSection from '../components/JobsListSection';
import JobsFilterControls from '../components/JobsFilterControls';
import PageShell from 'shared/ui/components/PageShell';

// ==============================|| JOBS PAGE ||============================== //

const Jobs = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('search') ?? '';
  const setSearchQuery = useCallback(
    (v: string) =>
      setSearchParams(
        (p) => {
          if (v) p.set('search', v);
          else p.delete('search');
          return p;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  const selectedStatusTab = (searchParams.get('status') as HrJobStatus | 'all') ?? 'all';
  const statusFilter = selectedStatusTab;
  const debouncedSearch = useDebouncedValue(searchQuery, 400);
  const [jobToDelete, setJobToDelete] = useState<HrJobListItem | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createFormErrors, setCreateFormErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });
  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity }), []);
  const filterParams: HrJobFilterParams = {
    page: 1,
    limit: 20,
    search: debouncedSearch || undefined,
    status: selectedStatusTab !== 'all' ? selectedStatusTab : undefined
  };

  const { data: jobsData, isLoading: isLoadingJobs, isError: isJobsError, error: jobsError, refetch: refetchJobs } = useJobs(filterParams);
  const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();
  const createJobMutation = useCreateJob();

  const jobs = jobsData?.jobs ?? [];
  const handleStatusTabChange = useCallback(
    (status: HrJobStatus | 'all') => {
      setSearchParams(
        (p) => {
          if (status && status !== 'all') p.set('status', status);
          else p.delete('status');
          return p;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleStatusFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value as HrJobStatus | 'all';
    setSearchParams(
      (p) => {
        if (value && value !== 'all') p.set('status', value);
        else p.delete('status');
        return p;
      },
      { replace: true }
    );
  };

  const handleViewJob = useCallback((job: HrJobListItem) => navigate(`/hr/jobs/${job.id}`), [navigate]);
  const handleEditJob = useCallback((job: HrJobListItem) => navigate(`/hr/jobs/${job.id}/edit`), [navigate]);
  const handleDuplicateJob = useCallback((job: HrJobListItem) => duplicateJobMutation.mutate(job.id), [duplicateJobMutation]);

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

  const statusTabs = useMemo(() => buildStatusTabs(t as (key: string, fallback?: string) => string, theme.palette), [t, theme.palette]);

  return (
    <PageShell
      eyebrow={t('job.pageContext', 'Trung tâm vận hành tuyển dụng')}
      title={t('job.title')}
      subtitle={t('job.manageJobsSubtitle')}
      actions={
        <Button variant="contained" startIcon={<Add />} onClick={() => setCreateDialogOpen(true)} sx={{ whiteSpace: 'nowrap' }}>
          {t('job.createNew')}
        </Button>
      }
    >
      <JobsFilterControls
        theme={theme}
        t={t as (key: string, fallback?: string) => string}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
      />

      <JobsStatusTabs
        isLoading={isLoadingCounts}
        tabs={statusTabs}
        counts={statusCounts}
        selected={selectedStatusTab}
        onSelect={handleStatusTabChange}
      />

      <JobsListSection
        t={t as (key: string, fallback?: string) => string}
        jobs={jobs}
        isLoading={isLoadingJobs}
        isError={isJobsError}
        error={jobsError}
        searchQuery={searchQuery}
        onRetry={refetchJobs}
        onView={handleViewJob}
        onEdit={handleEditJob}
        onDuplicate={handleDuplicateJob}
        onDelete={handleDeleteClick}
      />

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
    </PageShell>
  );
};

export default Jobs;
