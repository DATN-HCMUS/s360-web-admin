import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Snackbar, Stack } from '@mui/material';
import PageShell from 'shared/ui/components/PageShell';
import { useJob, useUpdateJob } from 'features/hr/jobs';
import { parseApiError } from 'shared/api/error';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { datetimeLocalToISO, isoToDatetimeLocal } from '../utils/publishDateUtils';
import CreateJobDialog, { type CreateJobFormData } from '../components/CreateJobDialog';
import { useTranslation } from 'react-i18next';

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const getIdFromRef = (value: unknown): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value !== 'object') return '';

  const ref = value as Record<string, unknown>;
  return asString(ref.id) || asString(ref._id) || asString(ref.value) || '';
};

const normalizeJobType = (value: string): string => value.trim().toLowerCase().replace(/-/g, '_');

const normalizeApplicationMethod = (value: string): string => {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'platform') return 'internal';
  if (normalized === 'url') return 'external';
  return normalized || 'internal';
};

const JobEditPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: job, isLoading, isError } = useJob(id ?? '');
  const updateJobMutation = useUpdateJob();
  const [serverErrors, setServerErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const initialData = useMemo<Partial<CreateJobFormData> | undefined>(() => {
    if (!job) return undefined;

    const rawJob = job as unknown as Record<string, unknown>;
    const rawLocation = (rawJob.location as Record<string, unknown> | undefined) ?? {};
    const rawSalary = (rawJob.salary as Record<string, unknown> | undefined) ?? {};
    const rawProvince = (rawLocation.province as Record<string, unknown> | undefined) ?? {};
    const rawCurrency = (rawSalary.currency as Record<string, unknown> | undefined) ?? {};

    const salaryMin =
      typeof rawSalary.min === 'number'
        ? String(rawSalary.min)
        : typeof rawJob.salaryMin === 'number'
          ? String(rawJob.salaryMin)
          : typeof rawJob.salary_min === 'number'
            ? String(rawJob.salary_min)
            : '';
    const salaryMax =
      typeof rawSalary.max === 'number'
        ? String(rawSalary.max)
        : typeof rawJob.salaryMax === 'number'
          ? String(rawJob.salaryMax)
          : typeof rawJob.salary_max === 'number'
            ? String(rawJob.salary_max)
            : '';

    return {
      company: job.company?.name ?? '',
      title: job.title,
      jobIndustryId:
        getIdFromRef(rawJob.jobIndustry) ||
        getIdFromRef(rawJob.job_industry) ||
        asString(rawJob.jobIndustryId) ||
        asString(rawJob.job_industry_id) ||
        asString(rawJob.category) ||
        '',
      jobFunctionId:
        getIdFromRef(rawJob.jobFunction) ||
        getIdFromRef(rawJob.job_function) ||
        asString(rawJob.jobFunctionId) ||
        asString(rawJob.job_function_id) ||
        asString(rawJob.subCategory) ||
        asString(rawJob.sub_category) ||
        '',
      jobExperienceLevelId:
        getIdFromRef(rawJob.jobExperienceLevel) ||
        getIdFromRef(rawJob.job_experience_level) ||
        asString(rawJob.jobExperienceLevelId) ||
        asString(rawJob.job_experience_level_id) ||
        '',
      jobType: normalizeJobType(asString(rawJob.jobType) || asString(rawJob.job_type) || 'full_time'),
      address: asString(rawLocation.address) || asString(rawJob.address),
      provinceId: getIdFromRef(rawProvince) || asString(rawJob.provinceId) || asString(rawJob.province_id) || '',
      salaryMin,
      salaryMax,
      currencyId: getIdFromRef(rawCurrency) || asString(rawJob.currencyId) || asString(rawJob.currency_id) || '',
      description: job.description,
      requirements: job.requirements,
      benefits: job.benefits,
      applicationMethod: normalizeApplicationMethod(asString(rawJob.applicationMethod) || asString(rawJob.application_method)),
      applicationUrl: asString(rawJob.applicationUrl) || asString(rawJob.application_url),
      applicationEmail: asString(rawJob.applicationEmail) || asString(rawJob.application_email),
      deadline: asString(rawJob.deadline) ? asString(rawJob.deadline).slice(0, 10) : '',
      publishDate: isoToDatetimeLocal(asString(rawJob.publishDate) || asString(rawJob.publish_date)),
      skillIds: (job.skills ?? []).map((s) => s.id)
    };
  }, [job]);

  const handleSubmit = (formData: CreateJobFormData) => {
    if (!id) return;

    const payload = {
      title: formData.title,
      description: formData.description,
      requirements: formData.requirements,
      benefits: formData.benefits,
      jobType: formData.jobType,
      jobIndustryId: formData.jobIndustryId || undefined,
      jobFunctionId: formData.jobFunctionId || undefined,
      jobExperienceLevelId: formData.jobExperienceLevelId,
      provinceId: formData.provinceId || undefined,
      address: formData.address,
      salaryMin: formData.salaryType === 'range' && formData.salaryMin ? Number(formData.salaryMin.replace(/\D/g, '')) : undefined,
      salaryMax: formData.salaryType === 'range' && formData.salaryMax ? Number(formData.salaryMax.replace(/\D/g, '')) : undefined,
      currencyId: formData.salaryType === 'range' ? formData.currencyId || undefined : undefined,
      applicationMethod: formData.applicationMethod,
      applicationUrl: formData.applicationUrl || undefined,
      applicationEmail: formData.applicationEmail || undefined,
      deadline: formData.deadline,
      publishDate: formData.publishDate ? datetimeLocalToISO(formData.publishDate) : undefined,
      skillIds: formData.skillIds || []
    };

    setServerErrors({});
    updateJobMutation.mutate(
      { id, jobData: payload },
      {
        onSuccess: () => {
          setSnackbar({ open: true, message: 'Cập nhật công việc thành công', severity: 'success' });
          navigate(`/hr/jobs/${id}`);
        },
        onError: (error) => {
          const parsed = parseApiError(error, 'Không thể cập nhật công việc. Vui lòng thử lại.');
          const mappedFieldErrors: Partial<Record<keyof CreateJobFormData, string>> = {};
          const fieldAliases: Array<[keyof CreateJobFormData, string[]]> = [
            ['title', ['title']],
            ['jobIndustryId', ['jobIndustryId', 'job_industry_id', 'category']],
            ['jobFunctionId', ['jobFunctionId', 'job_function_id', 'subCategory', 'sub_category']],
            ['jobExperienceLevelId', ['jobExperienceLevelId', 'job_experience_level_id']],
            ['jobType', ['jobType', 'job_type']],
            ['address', ['address']],
            ['provinceId', ['provinceId', 'province_id']],
            ['salaryMin', ['salaryMin', 'salary_min']],
            ['salaryMax', ['salaryMax', 'salary_max']],
            ['currencyId', ['currencyId', 'currency_id']],
            ['description', ['description']],
            ['requirements', ['requirements']],
            ['benefits', ['benefits']],
            ['applicationMethod', ['applicationMethod', 'application_method']],
            ['applicationUrl', ['applicationUrl', 'application_url']],
            ['applicationEmail', ['applicationEmail', 'application_email']],
            ['deadline', ['deadline']],
            ['publishDate', ['publishDate', 'publish_date']]
          ];

          fieldAliases.forEach(([field, aliases]) => {
            const message = aliases.map((alias) => parsed.fieldErrors[alias]).find(Boolean);
            if (message) mappedFieldErrors[field] = message;
          });

          setServerErrors(mappedFieldErrors);
          setSnackbar({ open: true, message: parsed.message, severity: 'error' });
        }
      }
    );
  };

  if (isLoading) {
    return <DataLoadingState message={t('jobs.loadingDetail')} sx={{ py: 10 }} />;
  }

  if (isError || !job) {
    return (
      <Stack spacing={2}>
        <DataErrorState message={t('jobs.notFound')} sx={{ p: 0 }} />
      </Stack>
    );
  }

  return (
    <PageShell eyebrow={t('mod.jobsQueue.eyebrow')} title="Chỉnh sửa công việc">
      <CreateJobDialog
        open
        onClose={() => navigate(`/hr/jobs/${id}`)}
        onSubmit={handleSubmit}
        serverErrors={serverErrors}
        initialData={initialData}
        dialogTitle="Chỉnh sửa công việc"
        submitLabel="Cập nhật công việc"
        mode="page"
      />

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

export default JobEditPage;
