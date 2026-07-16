import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Button, Stack, Paper } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import { useScholarshipDetail, useUpdateScholarship, useUploadScholarshipImage } from 'features/hr/scholarships';
import type { HrScholarship as Scholarship } from '../model/types';
import { useState, useEffect } from 'react';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { ScholarshipFormCoreSections, ScholarshipFormActions, TagInputSection, ImageUploadField } from '../components';
import { getFieldErrorMessage, parseApiError } from 'shared/api/error';
import { useTranslation } from 'react-i18next';
import {
  asNumber,
  asNumberOrUndefined,
  asString,
  normalizeDateInput,
  normalizeStringArray,
  scholarshipStatusOptions
} from '../utils/scholarshipFormUtils';

interface ScholarshipEditFormData extends Omit<Scholarship, 'requirements'> {
  requirements?: string[];
}

export default function ScholarshipEdit() {
  const { t } = useTranslation();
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

      const imageUrlValue = asString(raw.imageUrl ?? raw.image_url);
      setImageUrl(imageUrlValue || undefined);
    }
  }, [routePrefill, scholarship, reset]);

  const addTag = (field: 'benefits' | 'requirements' | 'targetMajors', value: string, clear: () => void) => {
    if (!value.trim()) return;
    const current = formValues[field] || [];
    setValue(field, [...current, value]);
    clear();
  };

  const handleAddBenefit = () => addTag('benefits', benefitsInput, () => setBenefitsInput(''));
  const handleAddRequirement = () => addTag('requirements', requirementsInput, () => setRequirementsInput(''));
  const handleAddMajor = () => addTag('targetMajors', majorsInput, () => setMajorsInput(''));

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
      const errorMessage = err.response?.data?.message || 'Tải ảnh lên thất bại';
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
      const parsed = parseApiError(error, 'Không thể cập nhật học bổng. Vui lòng thử lại.');
      const hasFieldErrors = Object.keys(parsed.fieldErrors).length > 0;
      setSubmitError(hasFieldErrors ? null : parsed.message);

      const fieldMapping: Array<{ formKey: keyof ScholarshipEditFormData; apiKeys: string[] }> = [
        { formKey: 'title', apiKeys: ['title'] },
        { formKey: 'company', apiKeys: ['company'] },
        { formKey: 'description', apiKeys: ['description'] },
        { formKey: 'amount', apiKeys: ['amount'] },
        { formKey: 'amountCurrency', apiKeys: ['amountCurrency', 'amount_currency'] },
        { formKey: 'deadline', apiKeys: ['deadline'] },
        { formKey: 'status', apiKeys: ['status'] },
        { formKey: 'totalSlots', apiKeys: ['totalSlots', 'total_slots'] },
        { formKey: 'minGPA', apiKeys: ['minGPA', 'min_g_p_a'] },
        { formKey: 'targetMajors', apiKeys: ['targetMajors', 'target_majors'] },
        { formKey: 'requirements', apiKeys: ['requirements'] },
        { formKey: 'benefits', apiKeys: ['benefits'] }
      ];

      fieldMapping.forEach(({ formKey, apiKeys }) => {
        const [primary, ...aliases] = apiKeys;
        const message = getFieldErrorMessage(parsed.fieldErrors, primary, ...aliases);
        if (message) setError(formKey, { type: 'server', message });
      });
    }
  };

  if (!routePrefill && isLoadingDetail) {
    return <DataLoadingState message={t('scholarships.loadingDetail')} sx={{ minHeight: '70vh' }} />;
  }

  if (!id) return <DataErrorState message={t('scholarships.missingId')} sx={{ p: 0 }} />;
  if (!routePrefill && (isDetailError || !scholarship?.id)) {
    return <DataErrorState message={t('scholarships.loadEditError')} sx={{ p: 0 }} />;
  }

  return (
    <PageShell
      eyebrow={
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/hr/scholarships')} size="small">
          {t('scholarships.backToScholarships', 'Quay lại học bổng')}
        </Button>
      }
      title={t('scholarships.editTitle')}
      subtitle={t('scholarships.editSubtitle')}
    >
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
        {(updateMutation.isError || submitError) && (
          <DataErrorState message={submitError || t('scholarships.loadError')} sx={{ p: 0, mb: 2 }} />
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2.5}>
            <ScholarshipFormCoreSections control={control} errors={errors} statusOptions={scholarshipStatusOptions} />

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
              title={t('scholarships.benefits')}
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
              isPending={updateMutation.isPending}
              submitLabel={t('scholarships.updateBtn', 'Cập nhật học bổng')}
              pendingLabel={t('common.saving', 'Đang lưu...')}
            />
          </Stack>
        </form>
      </Paper>
    </PageShell>
  );
}
