import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { Button, Stack, Paper } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import { useCreateScholarship, useUploadScholarshipImage } from 'features/hr/scholarships';
import { useMyCompanyQuery } from 'features/hr/company';
import { scholarshipFormSchema } from '../validation/scholarshipSchema';
import { ScholarshipFormCoreSections, ScholarshipFormActions, TagInputSection, ImageUploadField } from '../components';
import { getFieldErrorMessage, parseApiError } from 'shared/api/error';
import { DataErrorState } from 'shared/ui/components/DataStates';
import { useTranslation } from 'react-i18next';

type ScholarshipFormData = z.input<typeof scholarshipFormSchema>;

export default function ScholarshipCreate() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [benefitsInput, setBenefitsInput] = useState('');
  const [requirementsInput, setRequirementsInput] = useState('');
  const [majorsInput, setMajorsInput] = useState('');
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    watch,
    setValue,
    formState: { errors }
  } = useForm<ScholarshipFormData>({
    resolver: zodResolver(scholarshipFormSchema),
    defaultValues: {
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
      benefits: []
    }
  });

  const { data: myCompany } = useMyCompanyQuery();

  useEffect(() => {
    if (myCompany?.name) {
      setValue('company', myCompany.name);
    }
  }, [myCompany, setValue]);

  const createMutation = useCreateScholarship();
  const uploadImageMutation = useUploadScholarshipImage();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const formValues = watch();
  const statusOptions = [
    { value: 'draft', label: t('scholarships.status.draft', 'Nháp') },
    { value: 'pending', label: t('scholarships.status.pending', 'Chờ duyệt') },
    { value: 'active', label: t('scholarships.status.active', 'Đang mở') },
    { value: 'expired', label: t('scholarships.status.expired', 'Hết hạn') },
    { value: 'closed', label: t('scholarships.status.closed', 'Đã đóng') }
  ];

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
    setImageUploadError(null);
    setPendingImageFile(file);
  };

  const onSubmit = async (data: ScholarshipFormData) => {
    setSubmitError(null);
    try {
      const submitData = {
        ...data,
        amount: Number(data.amount),
        totalSlots: Number(data.totalSlots),
        minGPA: data.minGPA === undefined ? undefined : Number(data.minGPA),
        requirements: data.requirements || []
      };
      const createdScholarship = await createMutation.mutateAsync(submitData);

      if (pendingImageFile && createdScholarship?.id) {
        try {
          await uploadImageMutation.mutateAsync({
            id: createdScholarship.id,
            file: pendingImageFile,
            uploadType: 'public'
          });
        } catch (error) {
          const err = error as { response?: { data?: { message?: string } } };
          setImageUploadError(err.response?.data?.message || 'Tải ảnh lên thất bại');
        }
      }

      navigate('/hr/scholarships');
    } catch (error) {
      const parsed = parseApiError(error, 'Không thể tạo học bổng. Vui lòng thử lại.');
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

  return (
    <PageShell
      eyebrow={
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/hr/scholarships')} size="small">
          {t('scholarships.backToScholarships', 'Quay lại học bổng')}
        </Button>
      }
      title={t('scholarships.createTitle')}
      subtitle={t('scholarships.createSubtitle')}
    >
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
        {(createMutation.isError || submitError) && (
          <DataErrorState message={submitError || t('scholarships.loadError')} sx={{ p: 0, mb: 2 }} />
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2.5}>
            <ScholarshipFormCoreSections control={control} errors={errors} statusOptions={statusOptions} />

            <ImageUploadField
              onUpload={handleImageUpload}
              isLoading={uploadImageMutation.isPending}
              error={imageUploadError || undefined}
              onClear={() => {
                setPendingImageFile(null);
                setImageUploadError(null);
              }}
            />

            <TagInputSection
              title={t('scholarships.targetIndustries')}
              inputLabel={t('scholarships.addMajor', 'Thêm ngành')}
              addButtonLabel={t('common.add', 'Thêm')}
              inputValue={majorsInput}
              onInputChange={setMajorsInput}
              onAdd={handleAddMajor}
              items={formValues.targetMajors || []}
              onRemove={(idx) => handleRemove(formValues.targetMajors || [], idx, 'targetMajors')}
            />

            <TagInputSection
              title={t('scholarships.requirements')}
              inputLabel={t('scholarships.addRequirement', 'Thêm yêu cầu')}
              addButtonLabel={t('common.add', 'Thêm')}
              inputValue={requirementsInput}
              onInputChange={setRequirementsInput}
              onAdd={handleAddRequirement}
              items={formValues.requirements || []}
              onRemove={(idx) => handleRemove(formValues.requirements || [], idx, 'requirements')}
            />

            <TagInputSection
              title={t('scholarships.benefits', 'Quyền lợi')}
              inputLabel={t('scholarships.addBenefit', 'Thêm quyền lợi')}
              addButtonLabel={t('common.add', 'Thêm')}
              inputValue={benefitsInput}
              onInputChange={setBenefitsInput}
              onAdd={handleAddBenefit}
              items={formValues.benefits || []}
              onRemove={(idx) => handleRemove(formValues.benefits || [], idx, 'benefits')}
            />

            <ScholarshipFormActions
              onCancel={() => navigate('/hr/scholarships')}
              isPending={createMutation.isPending}
              submitLabel={t('scholarships.createBtn', 'Tạo học bổng')}
              pendingLabel={t('common.creating', 'Đang tạo...')}
            />
          </Stack>
        </form>
      </Paper>
    </PageShell>
  );
}
