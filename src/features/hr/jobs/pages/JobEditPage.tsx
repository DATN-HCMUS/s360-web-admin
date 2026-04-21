import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, CircularProgress, Snackbar, Stack, Typography } from '@mui/material';
import { useJob, useUpdateJob } from 'features/hr/jobs';
import { parseApiError } from 'shared/api/error';
import { datetimeLocalToISO, isoToDatetimeLocal } from '../utils/publishDateUtils';
import CreateJobDialog, { type CreateJobFormData } from '../components/CreateJobDialog';
import type { JobImageItem } from '../components/JobImagesField';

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

const mapJobImages = (images: unknown, fallbackTimestamp: string, jobId: string): JobImageItem[] => {
  if (!Array.isArray(images)) return [];

  return images
    .filter((image): image is string => typeof image === 'string' && image.trim().length > 0)
    .map((imageUrl, index) => ({
      id: `${jobId || 'job'}-image-${index}`,
      previewUrl: imageUrl,
      uploadedUrl: imageUrl,
      uploadedAt: fallbackTimestamp,
      status: 'ready' as const,
      origin: 'existing' as const,
      fileName: `Image ${index + 1}`
    }));
};

const JobEditPage = () => {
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
        ? rawSalary.min
        : typeof rawJob.salaryMin === 'number'
          ? rawJob.salaryMin
          : typeof rawJob.salary_min === 'number'
            ? rawJob.salary_min
            : '';
    const salaryMax =
      typeof rawSalary.max === 'number'
        ? rawSalary.max
        : typeof rawJob.salaryMax === 'number'
          ? rawJob.salaryMax
          : typeof rawJob.salary_max === 'number'
            ? rawJob.salary_max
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
      images: mapJobImages(
        rawJob.images,
        asString(rawJob.updatedAt ?? rawJob.updated_at) || new Date().toISOString(),
        asString(rawJob.id ?? rawJob._id)
      )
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
      salaryMin: formData.salaryMin === '' ? undefined : Number(formData.salaryMin),
      salaryMax: formData.salaryMax === '' ? undefined : Number(formData.salaryMax),
      currencyId: formData.currencyId || undefined,
      applicationMethod: formData.applicationMethod,
      applicationUrl: formData.applicationUrl || undefined,
      applicationEmail: formData.applicationEmail || undefined,
      deadline: formData.deadline,
      publishDate: formData.publishDate ? datetimeLocalToISO(formData.publishDate) : undefined,
      images: formData.images.filter((image) => image.status === 'ready' && image.uploadedUrl).map((image) => image.uploadedUrl)
    };

    setServerErrors({});
    updateJobMutation.mutate(
      { id, jobData: payload },
      {
        onSuccess: () => {
          setSnackbar({ open: true, message: 'Job updated successfully', severity: 'success' });
          navigate(`/hr/jobs/${id}`);
        },
        onError: (error) => {
          const parsed = parseApiError(error, 'Failed to update job. Please try again.');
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
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !job) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">Job not found</Alert>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h3" fontWeight={700}>
          Edit Job
        </Typography>
      </Box>

      <CreateJobDialog
        open
        onClose={() => navigate(`/hr/jobs/${id}`)}
        onSubmit={handleSubmit}
        serverErrors={serverErrors}
        initialData={initialData}
        dialogTitle="Edit Job"
        submitLabel="Update Job"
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
    </Stack>
  );
};

export default JobEditPage;
