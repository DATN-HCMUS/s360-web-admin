import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, CircularProgress, Snackbar, Stack } from '@mui/material';
import { useJob, useUpdateJob } from 'features/hr/jobs';
import { parseApiError } from 'shared/api/error';
import CreateJobDialog, { type CreateJobFormData } from '../components/CreateJobDialog';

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

    return {
      company: job.company?.name ?? '',
      title: job.title,
      jobIndustryId: job.jobIndustry?.id ?? '',
      jobFunctionId: job.jobFunction?.id ?? '',
      jobExperienceLevelId: job.jobExperienceLevel?.id ?? '',
      jobType: job.jobType,
      address: job.location?.address ?? '',
      provinceId: job.location?.province?.id ?? '',
      salaryMin: job.salary?.min ?? '',
      salaryMax: job.salary?.max ?? '',
      currencyId: job.salary?.currency?.id ?? '',
      description: job.description,
      requirements: job.requirements,
      benefits: job.benefits,
      applicationMethod: job.applicationMethod,
      applicationUrl: job.applicationUrl ?? '',
      applicationEmail: job.applicationEmail ?? '',
      deadline: job.deadline ? job.deadline.slice(0, 10) : ''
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
      address: formData.address || undefined,
      provinceId: formData.provinceId || undefined,
      salaryMin: formData.salaryMin === '' ? undefined : Number(formData.salaryMin),
      salaryMax: formData.salaryMax === '' ? undefined : Number(formData.salaryMax),
      currencyId: formData.currencyId || undefined,
      applicationMethod: formData.applicationMethod,
      applicationUrl: formData.applicationUrl || undefined,
      applicationEmail: formData.applicationEmail || undefined,
      deadline: formData.deadline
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
            ['deadline', ['deadline']]
          ];

          fieldAliases.forEach(([field, aliases]) => {
            const message = aliases.map((alias) => parsed.fieldErrors[alias]).find(Boolean);
            if (message) mappedFieldErrors[field] = message;
          });

          setServerErrors(mappedFieldErrors);
          if (Object.keys(mappedFieldErrors).length === 0) {
            setSnackbar({ open: true, message: parsed.message, severity: 'error' });
          }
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
    <>
      <CreateJobDialog
        open
        onClose={() => navigate(`/hr/jobs/${id}`)}
        onSubmit={handleSubmit}
        serverErrors={serverErrors}
        initialData={initialData}
        dialogTitle="Edit Job"
        submitLabel="Update Job"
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
    </>
  );
};

export default JobEditPage;
