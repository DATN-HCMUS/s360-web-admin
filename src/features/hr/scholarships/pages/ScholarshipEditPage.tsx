import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Box, Stack, CircularProgress, Alert, Paper } from '@mui/material';
import { useScholarshipDetail, useUpdateScholarship } from 'features/hr/scholarships';
import type { HrScholarship as Scholarship } from '../model/types';
import { useState, useEffect } from 'react';
import { ScholarshipFormCoreSections, ScholarshipFormHeader, ScholarshipFormActions, TagInputSection } from '../components';
import { getFieldErrorMessage, parseApiError } from 'shared/api/error';

interface ScholarshipEditFormData extends Omit<Scholarship, 'requirements'> {
  requirements?: string[];
}

export default function ScholarshipEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [benefitsInput, setBenefitsInput] = useState('');
  const [requirementsInput, setRequirementsInput] = useState('');
  const [majorsInput, setMajorsInput] = useState('');

  const { data: scholarship, isLoading: isLoadingDetail } = useScholarshipDetail(id || '');
  const updateMutation = useUpdateScholarship();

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
    if (scholarship) {
      reset({
        ...scholarship,
        requirements: scholarship.requirements || []
      });
    }
  }, [scholarship, reset]);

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

  const onSubmit = async (data: ScholarshipEditFormData) => {
    if (!id) return;
    setSubmitError(null);

    try {
      const submitData = {
        title: data.title,
        company: data.company,
        description: data.description,
        amount: Number(data.amount),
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
      if (deadlineError) setError('deadline', { type: 'server', message: deadlineError });
      if (statusError) setError('status', { type: 'server', message: statusError });
      if (totalSlotsError) setError('totalSlots', { type: 'server', message: totalSlotsError });
      if (minGpaError) setError('minGPA', { type: 'server', message: minGpaError });
      if (targetMajorsError) setError('targetMajors', { type: 'server', message: targetMajorsError });
      if (requirementsError) setError('requirements', { type: 'server', message: requirementsError });
      if (benefitsError) setError('benefits', { type: 'server', message: benefitsError });
    }
  };

  if (isLoadingDetail) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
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

