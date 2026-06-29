import { useState, useEffect, useMemo } from 'react';
import { jwtDecode } from 'jwt-decode';
import type { SelectChangeEvent } from '@mui/material';
import { useJobFilterOptions } from 'features/hr/jobs';
import { useAppSelector } from 'app/store/hooks';
import { isRichTextEmpty } from 'components/third-party/RichTextEditor';
import { isoToDatetimeLocal } from '../utils/publishDateUtils';
import { useTranslation } from 'shared/hooks';
import { INITIAL_FORM_DATA, extractCompanyFromEmail } from '../model/createJobTypes';
import type { CreateJobFormData, SelectOption } from '../model/createJobTypes';
import { useQuery } from '@tanstack/react-query';
import { skillsApi } from 'features/admin/skills/api/skillsApi';

export type { CreateJobFormData };

export const formatSalaryValue = (val: string | number, currencyLabel: string): string => {
  const clean = String(val).replace(/\D/g, '');
  if (!clean) return '';
  const num = Number(clean);
  const isUSD = currencyLabel.toUpperCase().includes('USD') || currencyLabel.includes('$');
  if (isUSD) {
    return num.toLocaleString('en-US'); // uses comma ","
  } else {
    return num.toLocaleString('de-DE'); // uses dot "."
  }
};

interface UseCreateJobFormOptions {
  open: boolean;
  serverErrors?: Partial<Record<keyof CreateJobFormData, string>>;
  initialData?: Partial<CreateJobFormData>;
  onClose: () => void;
  onSubmit: (data: CreateJobFormData) => void;
}

export function useCreateJobForm({ open, serverErrors = {}, initialData, onClose, onSubmit }: UseCreateJobFormOptions) {
  const { t } = useTranslation();
  const accessToken = useAppSelector((state) => state.adminAuth.accessToken);
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<CreateJobFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});

  const STEP_LABELS = [t('createJob.stepBasicInfo'), t('createJob.stepRequirements'), t('createJob.stepConfirm')];

  const { data: skillsData } = useQuery({
    queryKey: ['skills', 'list', 'active'],
    queryFn: () => skillsApi.list({ status: 'active' }),
    staleTime: 5 * 60 * 1000,
    enabled: open
  });

  const skillsOptions = useMemo<SelectOption[]>(() => {
    return (skillsData ?? []).map((s) => ({
      label: s.name,
      value: s.id
    }));
  }, [skillsData]);

  const { data: filterOptionsData } = useJobFilterOptions();
  const filterFields = useMemo(() => filterOptionsData?.filters ?? [], [filterOptionsData]);
  const industryFunctionMappings = useMemo(() => filterOptionsData?.taxonomy?.industryFunctions ?? [], [filterOptionsData]);

  const mappedFunctionIdsByIndustry = useMemo(() => {
    const mapping = new Map<string, Set<string>>();
    industryFunctionMappings.forEach((item) => {
      if (!mapping.has(item.industryId)) mapping.set(item.industryId, new Set<string>());
      mapping.get(item.industryId)?.add(item.functionId);
    });
    return mapping;
  }, [industryFunctionMappings]);

  const industries: SelectOption[] = filterFields.find((f) => f.field === 'job_industry_id')?.options ?? [];
  const jobFunctions: SelectOption[] = useMemo(
    () => filterFields.find((f) => f.field === 'job_function_id')?.options ?? [],
    [filterFields]
  );
  const experienceLevels = useMemo(() => {
    const rawOptions = filterFields.find((f) => f.field === 'job_experience_level_id')?.options ?? [];
    const LEVEL_RANK: Record<string, number> = {
      intern: 1,
      fresher: 2,
      junior: 3,
      middle: 4,
      mid: 4,
      senior: 5,
      lead: 6,
      principal: 7,
      manager: 8
    };
    return [...rawOptions].sort((a, b) => {
      const nameA = a.label.toLowerCase();
      const nameB = b.label.toLowerCase();
      const rankA = Object.entries(LEVEL_RANK).find(([key]) => nameA.includes(key))?.[1] ?? 99;
      const rankB = Object.entries(LEVEL_RANK).find(([key]) => nameB.includes(key))?.[1] ?? 99;
      return rankA - rankB;
    });
  }, [filterFields]);
  const provinces: SelectOption[] = filterFields.find((f) => f.field === 'province_id')?.options ?? [];
  const jobTypes: SelectOption[] = filterFields.find((f) => f.field === 'job_type')?.options ?? [];
  const currencies = useMemo(
    () => (filterFields as Array<{ field: string; options: SelectOption[] }>).find((f) => f.field === 'currency_id')?.options ?? [],
    [filterFields]
  );

  const filteredJobFunctions = useMemo(() => {
    if (!formData.jobIndustryId) return [];
    const allowedFunctionIds = mappedFunctionIdsByIndustry.get(formData.jobIndustryId);
    if (!allowedFunctionIds || allowedFunctionIds.size === 0) return [];
    const mappedOptions = jobFunctions.filter((option) => allowedFunctionIds.has(option.value));
    if (formData.jobFunctionId && !allowedFunctionIds.has(formData.jobFunctionId)) {
      const selectedOption = jobFunctions.find((option) => option.value === formData.jobFunctionId);
      if (selectedOption) return [...mappedOptions, selectedOption];
    }
    return mappedOptions;
  }, [formData.jobIndustryId, formData.jobFunctionId, jobFunctions, mappedFunctionIdsByIndustry]);

  useEffect(() => {
    if (!open || !accessToken) return;
    const updates: Partial<CreateJobFormData> = {};
    try {
      const decoded = jwtDecode<{ email?: string }>(accessToken);
      if (decoded.email) updates.company = extractCompanyFromEmail(decoded.email);
    } catch {
      /* ignore */
    }
    if (currencies.length > 0 && !formData.currencyId) updates.currencyId = currencies[0].value;
    if (Object.keys(updates).length > 0) setFormData((prev) => ({ ...prev, ...updates }));
  }, [open, accessToken, currencies, formData.currencyId]);

  useEffect(() => {
    if (!open || Object.keys(serverErrors).length === 0) return;
    setErrors((prev) => ({ ...prev, ...serverErrors }));
  }, [open, serverErrors]);

  useEffect(() => {
    if (!open || !initialData) return;
    const dataToSet = { ...initialData } as any;
    if (initialData.publishDate) dataToSet.publishDate = isoToDatetimeLocal(initialData.publishDate);
    
    const currencyLabel = currencies.find((c) => c.value === (initialData.currencyId || dataToSet.currencyId))?.label || '';

    if (initialData.salaryMin !== undefined && initialData.salaryMin !== null && initialData.salaryMin !== '') {
      dataToSet.salaryMin = formatSalaryValue(initialData.salaryMin, currencyLabel);
      dataToSet.salaryType = 'range';
    } else {
      dataToSet.salaryMin = '';
    }
    if (initialData.salaryMax !== undefined && initialData.salaryMax !== null && initialData.salaryMax !== '') {
      dataToSet.salaryMax = formatSalaryValue(initialData.salaryMax, currencyLabel);
      dataToSet.salaryType = 'range';
    } else {
      dataToSet.salaryMax = '';
    }
    if (!dataToSet.salaryType) {
      dataToSet.salaryType = 'negotiable';
    }

    setFormData((prev) => ({ ...prev, ...dataToSet }));
  }, [initialData, open, currencies]);

  const handleChange = (field: keyof CreateJobFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    let value = e.target.value;
    if (field === 'salaryMin' || field === 'salaryMax') {
      const currencyLabel = currencies.find((c) => c.value === formData.currencyId)?.label || '';
      value = formatSalaryValue(value, currencyLabel);
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleRichTextChange = (field: keyof CreateJobFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSelectChange = (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string>) => {
    const nextValue = e.target.value;
    if (field === 'jobIndustryId') {
      setFormData((prev) => ({
        ...prev,
        jobIndustryId: nextValue,
        jobFunctionId: prev.jobIndustryId === nextValue ? prev.jobFunctionId : ''
      }));
    } else if (field === 'salaryType') {
      setFormData((prev) => ({
        ...prev,
        salaryType: nextValue as 'negotiable' | 'range',
        ...(nextValue === 'negotiable' ? { salaryMin: '', salaryMax: '' } : {})
      }));
    } else if (field === 'currencyId') {
      const nextCurrencyLabel = currencies.find((c) => c.value === nextValue)?.label || '';
      setFormData((prev) => ({
        ...prev,
        currencyId: nextValue,
        salaryMin: prev.salaryMin ? formatSalaryValue(prev.salaryMin, nextCurrencyLabel) : '',
        salaryMax: prev.salaryMax ? formatSalaryValue(prev.salaryMax, nextCurrencyLabel) : ''
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: nextValue }));
    }
    if (errors[field] || (field === 'jobIndustryId' && errors.jobFunctionId)) {
      setErrors((prev) => ({ 
        ...prev, 
        [field]: undefined, 
        ...(field === 'jobIndustryId' ? { jobFunctionId: undefined } : {}) 
      }));
    }
  };

  const handleMultiSelectChange = (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string[]> | string[]) => {
    const value = Array.isArray(e) ? e : (e.target.value as string[]);
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof CreateJobFormData, string>> = {};
    if (step === 0) {
      if (!formData.title.trim()) newErrors.title = t('createJob.validation.titleRequired');
      if (!formData.jobIndustryId) newErrors.jobIndustryId = t('createJob.validation.industryRequired');
      if (!formData.jobFunctionId) newErrors.jobFunctionId = t('createJob.validation.functionRequired');
      if (!formData.jobExperienceLevelId) newErrors.jobExperienceLevelId = t('createJob.validation.levelRequired');
      if (!formData.jobType) newErrors.jobType = t('createJob.validation.jobTypeRequired');
      if (!formData.provinceId) newErrors.provinceId = t('createJob.validation.provinceRequired');
      if (isRichTextEmpty(formData.description)) newErrors.description = t('createJob.validation.descriptionRequired');
      if (formData.salaryType === 'range') {
        if (!formData.salaryMin) newErrors.salaryMin = t('createJob.validation.salaryMinRequired');
        if (!formData.salaryMax) newErrors.salaryMax = t('createJob.validation.salaryMaxRequired');
        if (formData.salaryMin && formData.salaryMax) {
          const minVal = Number(formData.salaryMin.replace(/\D/g, ''));
          const maxVal = Number(formData.salaryMax.replace(/\D/g, ''));
          if (minVal > maxVal) {
            newErrors.salaryMax = t('createJob.validation.salaryMaxInvalid', 'Lương tối đa phải lớn hơn lương tối thiểu');
          }
        }
      }
    } else if (step === 1) {
      if (isRichTextEmpty(formData.requirements)) newErrors.requirements = t('createJob.validation.requirementsRequired');
      if (isRichTextEmpty(formData.benefits)) newErrors.benefits = t('createJob.validation.benefitsRequired');
      if (!formData.deadline) newErrors.deadline = t('createJob.validation.deadlineRequired');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) setActiveStep((prev) => prev + 1);
  };
  const handleBack = () => setActiveStep((prev) => prev - 1);
  const handleSubmit = () => onSubmit(formData);
  const handleReset = () => {
    setActiveStep(0);
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
  };
  const handleDialogClose = () => {
    handleReset();
    onClose();
  };

  const getIndustryLabel = (value: string) => industries.find((i) => i.value === value)?.label ?? value;
  const getFunctionLabel = (value: string) => jobFunctions.find((f) => f.value === value)?.label ?? value;
  const getProvinceLabel = (value: string) => provinces.find((p) => p.value === value)?.label ?? value;

  return {
    activeStep,
    formData,
    errors,
    STEP_LABELS,
    industries,
    filteredJobFunctions,
    experienceLevels,
    provinces,
    jobTypes,
    currencies,
    skillsOptions,
    getIndustryLabel,
    getFunctionLabel,
    getProvinceLabel,
    handleChange,
    handleRichTextChange,
    handleSelectChange,
    handleMultiSelectChange,
    handleNext,
    handleBack,
    handleSubmit,
    handleDialogClose
  };
}
