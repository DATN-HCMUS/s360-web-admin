import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Box, Stack, CircularProgress, Alert, Paper } from '@mui/material';
import { useScholarshipDetail, useUpdateScholarship, useUploadScholarshipImage } from 'features/hr/scholarships';
import type { HrScholarship as Scholarship } from '../model/types';
import { useState, useEffect } from 'react';
import {
  ScholarshipFormCoreSections,
  ScholarshipFormHeader,
  ScholarshipFormActions,
  TagInputSection,
  ImageUploadField
} from '../components';
import { getFieldErrorMessage, parseApiError } from 'shared/api/error';

interface ScholarshipEditFormData extends Omit<Scholarship, 'requirements'> {
  requirements?: string[];
}

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const asNumber = (value: unknown, fallback = 0): number => {
  const normalized = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN;
  return Number.isFinite(normalized) ? normalized : fallback;
};

const asNumberOrUndefined = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const normalized = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN;
  return Number.isFinite(normalized) ? normalized : undefined;
};

const normalizeDateInput = (value: unknown): string => {
  const dateValue = asString(value);
  if (!dateValue) return '';
  return dateValue.length >= 10 ? dateValue.slice(0, 10) : dateValue;
};

const normalizeStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (!item || typeof item !== 'object') return '';
        const record = item as Record<string, unknown>;
        return asString(record.title) || asString(record.name) || asString(record.value);
      })
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

export default function ScholarshipEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const routePrefill = (location.state as { scholarshipPrefill?: Partial<Scholarship> } | null)?.scholarshipPrefill;
  const [benefitsInput, setBenefitsInput] = useState('');
  const [requirementsInput, setRequirementsInput] = useState('');
  const [majorsInput, setMajorsInput] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);

  const {
    data: scholarship,
    isLoading: isLoadingDetail,
    isError: isDetailError
  } = useScholarshipDetail(id || '', {
    enabled: Boolean(id)
  });
  const updateMutation = useUpdateScholarship();
  const uploadImageMutation = useUploadScholarshipImage();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
    reset
  } = useForm<ScholarshipEditFormData>({
    defaultValues: {
      id: '',
      title: '',
      company: '',
      description: '',
      amount: 0,
      amountCurrency: 'VND',
      deadline: new Date().toISOString().split('T')[0],
      status: 'draft',
      totalSlots: 1,
      minGPA: 0,
      targetMajors: [],
      requirements: [],
      benefits: [],
      applicationCount: 0,
      awardedCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  });

  const formValues = watch();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'pending', label: 'Pending' },
    { value: 'active', label: 'Active' },
    { value: 'expired', label: 'Expired' },
    { value: 'closed', label: 'Closed' }
  ];

  useEffect(() => {
    const source = scholarship || routePrefill;
    if (source) {
      const raw = source as unknown as Record<string, unknown>;

      reset({
        id: asString(raw.id),
        title: asString(raw.title),
        company: asString(raw.company),
        description: asString(raw.description),
        amount: asNumber(raw.amount, 0),
        amountCurrency: asString(raw.amountCurrency) || asString(raw.amount_currency) || 'VND',
        deadline: normalizeDateInput(raw.deadline),
        status: (asString(raw.status) || 'draft') as Scholarship['status'],
        totalSlots: asNumber(raw.totalSlots ?? raw.total_slots, 1),
        minGPA: asNumberOrUndefined(raw.minGPA ?? raw.min_g_p_a),
        targetMajors: normalizeStringArray(raw.targetMajors ?? raw.target_majors),
        requirements: normalizeStringArray(raw.requirements),
        benefits: normalizeStringArray(raw.benefits),
        applicationCount: asNumber(raw.applicationCount ?? raw.application_count, 0),
        awardedCount: asNumber(raw.awardedCount ?? raw.awarded_count, 0),
        createdAt: asString(raw.createdAt ?? raw.created_at) || new Date().toISOString(),
        updatedAt: asString(raw.updatedAt ?? raw.updated_at) || new Date().toISOString()
      });

      // Set image URL from scholarship
      const imageUrlValue = asString(raw.imageUrl ?? raw.image_url);
      if (imageUrlValue) {
        setImageUrl(imageUrlValue);
      } else {
        setImageUrl(undefined);
      }
    }
  }, [routePrefill, scholarship, reset]);

  const handleAddBenefit = () => {
    if (benefitsInput.trim()) {
      const current = formValues.benefits || [];
      setValue('benefits', [...current, benefitsInput]);
      setBenefitsInput('');
    }
  };

  const handleAddRequirement = () => {
    if (requirementsInput.trim()) {
      const current = formValues.requirements || [];
      setValue('requirements', [...current, requirementsInput]);
      setRequirementsInput('');
    }
  };

  const handleAddMajor = () => {
    if (majorsInput.trim()) {
      const current = formValues.targetMajors || [];
      setValue('targetMajors', [...current, majorsInput]);
      setMajorsInput('');
    }
  };

  const handleRemove = (array: string[], index: number, field: 'benefits' | 'requirements' | 'targetMajors') => {
    setValue(
      field,
      array.filter((_, i) => i !== index)
    );
  };

  const handleImageUpload = async (file: File) => {
    if (!id) return;

    setImageUploadError(null);
    try {
      const result = await uploadImageMutation.mutateAsync({
        id,
        file,
        uploadType: 'public'
      });

      if (result.imageUrl) {
        setImageUrl(result.imageUrl);
      }
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      const errorMessage = err.response?.data?.message || 'Failed to upload image';
      setImageUploadError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const onSubmit = async (data: ScholarshipEditFormData) => {
    if (!id) return;
    setSubmitError(null);

    try {
      const submitData = {
        title: data.title,
        company: data.company,
        description: data.description,
        amount: Number(data.amount),
        amountCurrency: data.amountCurrency || 'VND',
        deadline: data.deadline,
        status: data.status,
        totalSlots: Number(data.totalSlots),
        minGPA: data.minGPA === undefined ? undefined : Number(data.minGPA),
        targetMajors: data.targetMajors,
        benefits: data.benefits,
        requirements: data.requirements || []
      };

      await updateMutation.mutateAsync({ id, scholarship: submitData });
      navigate('/hr/scholarships');
    } catch (error) {
      const parsed = parseApiError(error, 'Failed to update scholarship. Please try again.');
      const hasFieldErrors = Object.keys(parsed.fieldErrors).length > 0;
      setSubmitError(hasFieldErrors ? null : parsed.message);

      const titleError = getFieldErrorMessage(parsed.fieldErrors, 'title');
      const companyError = getFieldErrorMessage(parsed.fieldErrors, 'company');
      const descriptionError = getFieldErrorMessage(parsed.fieldErrors, 'description');
      const amountError = getFieldErrorMessage(parsed.fieldErrors, 'amount');
      const amountCurrencyError = getFieldErrorMessage(parsed.fieldErrors, 'amountCurrency', 'amount_currency');
      const deadlineError = getFieldErrorMessage(parsed.fieldErrors, 'deadline');
      const statusError = getFieldErrorMessage(parsed.fieldErrors, 'status');
      const totalSlotsError = getFieldErrorMessage(parsed.fieldErrors, 'totalSlots', 'total_slots');
      const minGpaError = getFieldErrorMessage(parsed.fieldErrors, 'minGPA', 'min_g_p_a');
      const targetMajorsError = getFieldErrorMessage(parsed.fieldErrors, 'targetMajors', 'target_majors');
      const requirementsError = getFieldErrorMessage(parsed.fieldErrors, 'requirements');
      const benefitsError = getFieldErrorMessage(parsed.fieldErrors, 'benefits');

      if (titleError) setError('title', { type: 'server', message: titleError });
      if (companyError) setError('company', { type: 'server', message: companyError });
      if (descriptionError) setError('description', { type: 'server', message: descriptionError });
      if (amountError) setError('amount', { type: 'server', message: amountError });
      if (amountCurrencyError) setError('amountCurrency', { type: 'server', message: amountCurrencyError });
      if (deadlineError) setError('deadline', { type: 'server', message: deadlineError });
      if (statusError) setError('status', { type: 'server', message: statusError });
      if (totalSlotsError) setError('totalSlots', { type: 'server', message: totalSlotsError });
      if (minGpaError) setError('minGPA', { type: 'server', message: minGpaError });
      if (targetMajorsError) setError('targetMajors', { type: 'server', message: targetMajorsError });
      if (requirementsError) setError('requirements', { type: 'server', message: requirementsError });
      if (benefitsError) setError('benefits', { type: 'server', message: benefitsError });
    }
  };

  if (!routePrefill && isLoadingDetail) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!id) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">Missing scholarship id.</Alert>
      </Stack>
    );
  }

  if (!routePrefill && (isDetailError || !scholarship?.id)) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">Unable to load scholarship details for editing.</Alert>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <ScholarshipFormHeader
        title="Edit Scholarship"
        subtitle="Update scholarship information and save changes."
        onBack={() => navigate('/hr/scholarships')}
      />

      <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
        {(updateMutation.isError || submitError) && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {submitError || 'Failed to update scholarship. Please try again.'}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2.5}>
            <ScholarshipFormCoreSections control={control} errors={errors} statusOptions={statusOptions} />

            <ImageUploadField
              imageUrl={imageUrl}
              onUpload={handleImageUpload}
              isLoading={uploadImageMutation.isPending}
              error={imageUploadError || undefined}
              onClear={() => {
                setImageUrl(undefined);
                setImageUploadError(null);
              }}
            />

            <TagInputSection
              title="Target Majors"
              inputLabel="Add major"
              inputValue={majorsInput}
              onInputChange={setMajorsInput}
              onAdd={handleAddMajor}
              items={formValues.targetMajors || []}
              onRemove={(idx) => handleRemove(formValues.targetMajors || [], idx, 'targetMajors')}
            />

            <TagInputSection
              title="Requirements"
              inputLabel="Add requirement"
              inputValue={requirementsInput}
              onInputChange={setRequirementsInput}
              onAdd={handleAddRequirement}
              items={formValues.requirements || []}
              onRemove={(idx) => handleRemove(formValues.requirements || [], idx, 'requirements')}
            />

            <TagInputSection
              title="Benefits"
              inputLabel="Add benefit"
              inputValue={benefitsInput}
              onInputChange={setBenefitsInput}
              onAdd={handleAddBenefit}
              items={formValues.benefits || []}
              onRemove={(idx) => handleRemove(formValues.benefits || [], idx, 'benefits')}
            />

            <ScholarshipFormActions
              onCancel={() => navigate('/hr/scholarships')}
              isPending={updateMutation.isPending}
              submitLabel="Update Scholarship"
              pendingLabel="Updating..."
            />
          </Stack>
        </form>
      </Paper>
    </Stack>
  );
}
