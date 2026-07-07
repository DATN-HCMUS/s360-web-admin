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
  const [sortBy, setSortBy] = useState<string>('created_at_desc');

  let apiSortBy: HrJobFilterParams['sortBy'] = 'created_at';
  let apiSortOrder: HrJobFilterParams['sortOrder'] = 'desc';
  if (sortBy === 'created_at_asc') {
    apiSortBy = 'created_at';
    apiSortOrder = 'asc';
  } else if (sortBy === 'deadline_asc') {
    apiSortBy = 'deadline';
    apiSortOrder = 'asc';
  } else if (sortBy === 'apply_count_desc') {
    apiSortBy = 'apply_count';
    apiSortOrder = 'desc';
  } else if (sortBy === 'title_asc') {
    apiSortBy = 'title';
    apiSortOrder = 'asc';
  }

  const filterParams: HrJobFilterParams = {
    page: 1,
    limit: 20,
    search: debouncedSearch && debouncedSearch.trim().length >= 2 ? debouncedSearch.trim() : undefined,
    status: selectedStatusTab !== 'all' ? selectedStatusTab : undefined,
    sortBy: apiSortBy,
    sortOrder: apiSortOrder
  };

  const { data: jobsData, isLoading: isLoadingJobs, isError: isJobsError, error: jobsError, refetch: refetchJobs } = useJobs(filterParams);
  const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();
  const createJobMutation = useCreateJob();

  const rawJobs = jobsData?.jobs ?? [];
  const jobs = useMemo(() => {
    let list = [...rawJobs];
    const q = debouncedSearch ? debouncedSearch.trim().toLowerCase() : '';

    if (q) {
      list = list.filter((j) =>
        (j.title && j.title.toLowerCase().includes(q)) ||
        (j.company?.name && j.company.name.toLowerCase().includes(q)) ||
        (j.location?.province?.name && j.location.province.name.toLowerCase().includes(q)) ||
        (j.skills && j.skills.some((s) => s.name.toLowerCase().includes(q)))
      );
    }

    const getScore = (j: typeof rawJobs[number]) => {
      if (!q) return 0;
      const title = (j.title || '').toLowerCase();
      if (title.startsWith(q)) return 100;
      const words = title.split(/[\s,()./]+/);
      if (words.some((w) => w.startsWith(q))) return 80;
      if (title.includes(q)) return 60;
      const comp = (j.company?.name || '').toLowerCase();
      if (comp.startsWith(q) || comp.split(/[\s,()./]+/).some((w) => w.startsWith(q))) return 40;
      if (comp.includes(q)) return 30;
      return 10;
    };

    const now = Date.now();
    list.sort((a, b) => {
      if (q) {
        const scoreA = getScore(a);
        const scoreB = getScore(b);
        if (scoreA !== scoreB) {
          return scoreB - scoreA;
        }
      }

      if (sortBy === 'created_at_desc') {
        const timeA = new Date(a.createdAt || 0).getTime();
        const timeB = new Date(b.createdAt || 0).getTime();
        return timeB - timeA;
      }
      if (sortBy === 'created_at_asc') {
        const timeA = new Date(a.createdAt || 0).getTime();
        const timeB = new Date(b.createdAt || 0).getTime();
        return timeA - timeB;
      }
      if (sortBy === 'deadline_asc') {
        const timeA = new Date(a.deadline || 0).getTime();
        const timeB = new Date(b.deadline || 0).getTime();
        const aExpired = timeA < now;
        const bExpired = timeB < now;
        if (aExpired !== bExpired) {
          return aExpired ? 1 : -1;
        }
        return timeA - timeB;
      }
      if (sortBy === 'apply_count_desc') {
        return (b.applyCount || 0) - (a.applyCount || 0);
      }
      if (sortBy === 'title_asc') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return 0;
    });
    return list;
  }, [rawJobs, debouncedSearch, sortBy]);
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
  
  const handleDuplicateJob = useCallback(
    (job: HrJobListItem) => {
      duplicateJobMutation.mutate(job.id, {
        onSuccess: () => {
          showSnackbar(t('job.notify.duplicateSuccess', 'Nhân bản việc làm thành công!'), 'success');
        },
        onError: () => {
          showSnackbar(t('job.notify.duplicateError', 'Nhân bản việc làm thất bại.'), 'error');
        }
      });
    },
    [duplicateJobMutation, showSnackbar, t]
  );

  const handleDeleteClick = useCallback((job: HrJobListItem) => {
    setJobToDelete(job);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (jobToDelete) {
      deleteJobMutation.mutate(jobToDelete.id, {
        onSuccess: () => {
          showSnackbar(t('job.notify.deleteSuccess', 'Xóa việc làm thành công!'), 'success');
        },
        onError: () => {
          showSnackbar(t('job.notify.deleteError', 'Xóa việc làm thất bại.'), 'error');
        }
      });
    }
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, [jobToDelete, deleteJobMutation, showSnackbar, t]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, []);

  const handleCreateJob = useCallback(
    (formData: CreateJobFormData) => {
      const payload: Record<string, any> = {
        company: formData.company || undefined,
        title: formData.title,
        jobIndustryId: formData.jobIndustryId,
        jobFunctionId: formData.jobFunctionId,
        jobExperienceLevelId: formData.jobExperienceLevelId,
        jobType: formData.jobType,
        address: formData.address || undefined,
        provinceId: formData.provinceId,
        salaryMin: formData.salaryType === 'range' && formData.salaryMin ? Number(formData.salaryMin.replace(/\D/g, '')) : undefined,
        salaryMax: formData.salaryType === 'range' && formData.salaryMax ? Number(formData.salaryMax.replace(/\D/g, '')) : undefined,
        currencyId: formData.salaryType === 'range' ? formData.currencyId : undefined,
        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits,
        applicationMethod: formData.applicationMethod,
        applicationUrl: formData.applicationUrl || undefined,
        applicationEmail: formData.applicationEmail || undefined,
        deadline: formData.deadline,
        publishDate: formData.publishDate ? datetimeLocalToISO(formData.publishDate) : undefined,
        skillIds: formData.skillIds || []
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
            'publishDate',
            'skillIds'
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
        sortBy={sortBy}
        onSortByChange={setSortBy}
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
