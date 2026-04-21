import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Select,
  MenuItem,
  Button,
  IconButton,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  FormHelperText,
  type SelectChangeEvent
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Close, ArrowBack, ArrowForward } from '@mui/icons-material';

import { useJobFilterOptions, useUploadJobImage } from 'features/hr/jobs';
import { useAppSelector } from 'app/store/hooks';
import RichTextEditor, { isRichTextEmpty } from 'components/third-party/RichTextEditor';
import { isoToDatetimeLocal, formatPublishDateForDisplay } from '../utils/publishDateUtils';
import { useTranslation } from 'shared/hooks';
import JobImagesField, { MAX_JOB_IMAGES, type JobImageItem, JOB_IMAGE_ALLOWED_TYPES } from './JobImagesField';

// ==============================|| UTILS ||============================== //

import { jwtDecode } from 'jwt-decode';

/** Extract company name from email domain. e.g. hr@vietmap.com.vn → Vietmap */
export const extractCompanyFromEmail = (email: string): string => {
  const domain = email.split('@')[1];
  if (!domain) return '';
  // Take the first part of the domain (before first dot)
  const name = domain.split('.')[0];
  // Capitalize first letter
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// ==============================|| CREATE JOB FORM STATE ||============================== //

export interface CreateJobFormData {
  company: string;
  title: string;
  jobIndustryId: string;
  jobFunctionId: string;
  jobExperienceLevelId: string;
  jobType: string;
  address: string;
  provinceId: string;
  salaryMin: number | '';
  salaryMax: number | '';
  currencyId: string;
  description: string;
  requirements: string;
  benefits: string;
  applicationMethod: string;
  applicationUrl: string;
  applicationEmail: string;
  deadline: string;
  publishDate: string;
  images: JobImageItem[];
}

export const INITIAL_FORM_DATA: CreateJobFormData = {
  company: '',
  title: '',
  jobIndustryId: '',
  jobFunctionId: '',
  jobExperienceLevelId: '',
  jobType: 'full_time',
  address: '',
  provinceId: '',
  salaryMin: '',
  salaryMax: '',
  currencyId: '',
  description: '',
  requirements: '',
  benefits: '',
  applicationMethod: 'internal',
  applicationUrl: '',
  applicationEmail: '',
  deadline: '',
  publishDate: '',
  images: []
};

// ==============================|| CREATE JOB DIALOG ||============================== //

interface CreateJobDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateJobFormData) => void;
  serverErrors?: Partial<Record<keyof CreateJobFormData, string>>;
  initialData?: Partial<CreateJobFormData>;
  dialogTitle?: string;
  submitLabel?: string;
  mode?: 'dialog' | 'page';
}

const CreateJobDialog = ({
  open,
  onClose,
  onSubmit,
  serverErrors = {},
  initialData,
  dialogTitle,
  submitLabel,
  mode = 'dialog'
}: CreateJobDialogProps) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const accessToken = useAppSelector((state) => state.adminAuth.accessToken);
  const uploadJobImageMutation = useUploadJobImage();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<CreateJobFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});
  const [imageError, setImageError] = useState<string | undefined>(undefined);

  const STEP_LABELS = [t('createJob.stepBasicInfo'), t('createJob.stepRequirements'), t('createJob.stepConfirm')];

  const { data: filterFields = [] } = useJobFilterOptions();

  const industries = filterFields.find((f) => f.field === 'job_industry_id')?.options ?? [];
  const jobFunctions = filterFields.find((f) => f.field === 'job_function_id')?.options ?? [];
  const experienceLevels = filterFields.find((f) => f.field === 'job_experience_level_id')?.options ?? [];
  const provinces = filterFields.find((f) => f.field === 'province_id')?.options ?? [];
  const jobTypes = filterFields.find((f) => f.field === 'job_type')?.options ?? [];
  const currencies = useMemo(
    () =>
      (filterFields as Array<{ field: string; options: { label: string; value: string }[] }>).find((f) => f.field === 'currency_id')
        ?.options ?? [],
    [filterFields]
  );

  const createImageId = useCallback(
    () =>
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `job-image-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    []
  );

  const normalizeJobImages = useCallback(
    (images?: Partial<JobImageItem>[] | string[] | null): JobImageItem[] => {
      if (!Array.isArray(images)) return [];

      const mapped: Array<JobImageItem | null> = images.map((image, index) => {
        if (typeof image === 'string') {
          const timestamp = new Date().toISOString();

          return {
            id: `${createImageId()}-${index}`,
            previewUrl: image,
            uploadedUrl: image,
            uploadedAt: timestamp,
            status: 'ready' as const,
            origin: 'existing' as const,
            fileName: `Image ${index + 1}`
          };
        }

        const uploadedUrl =
          typeof image.uploadedUrl === 'string' ? image.uploadedUrl : typeof image.previewUrl === 'string' ? image.previewUrl : '';
        const previewUrl = typeof image.previewUrl === 'string' ? image.previewUrl : uploadedUrl;

        if (!uploadedUrl && !previewUrl) return null;

        return {
          id: image.id || createImageId(),
          previewUrl,
          uploadedUrl,
          uploadedAt: image.uploadedAt || new Date().toISOString(),
          status: (image.status as JobImageItem['status']) || 'ready',
          origin: (image.origin as JobImageItem['origin']) || 'existing',
          fileName: image.fileName,
          file: image.file,
          errorMessage: image.errorMessage
        };
      });

      return mapped.filter((image): image is JobImageItem => image !== null);
    },
    [createImageId]
  );

  const revokePreviewUrl = (image: JobImageItem) => {
    if (image.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(image.previewUrl);
    }
  };

  const validateImageFile = (file: File): string | null => {
    if (!JOB_IMAGE_ALLOWED_TYPES.includes(file.type as (typeof JOB_IMAGE_ALLOWED_TYPES)[number])) {
      return t('createJob.imageTypeError');
    }

    return null;
  };

  // Auto-detect company from HR email and set first currency as default
  useEffect(() => {
    if (open && accessToken) {
      const updates: Partial<CreateJobFormData> = {};
      try {
        const decoded = jwtDecode<{ email?: string }>(accessToken);
        if (decoded.email) {
          updates.company = extractCompanyFromEmail(decoded.email);
        }
      } catch {
        /* ignore */
      }

      if (currencies.length > 0 && !formData.currencyId) {
        updates.currencyId = currencies[0].value;
      }

      if (Object.keys(updates).length > 0) {
        setFormData((prev) => ({ ...prev, ...updates }));
      }
    }
  }, [open, accessToken, currencies, formData.currencyId]);

  useEffect(() => {
    if (!open) return;
    if (Object.keys(serverErrors).length === 0) return;
    setErrors((prev) => ({ ...prev, ...serverErrors }));
  }, [open, serverErrors]);

  useEffect(() => {
    if (!open) return;
    if (!initialData) return;

    // Convert publishDate from ISO format to datetime-local format
    const dataToSet = { ...initialData };
    if (initialData.publishDate) {
      dataToSet.publishDate = isoToDatetimeLocal(initialData.publishDate);
    }

    if (initialData.images) {
      dataToSet.images = normalizeJobImages(initialData.images as Partial<JobImageItem>[] | string[]);
    }

    setFormData((prev) => ({ ...prev, ...dataToSet }));
  }, [initialData, normalizeJobImages, open]);

  const handleChange = (field: keyof CreateJobFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleRichTextChange = (field: keyof CreateJobFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSelectChange = (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleAddImageFiles = async (files: File[]) => {
    const currentImages = formData.images;
    const availableSlots = MAX_JOB_IMAGES - currentImages.length;

    if (availableSlots <= 0) {
      setImageError(t('createJob.imageCountError', { count: MAX_JOB_IMAGES }));
      return;
    }

    const filesToUpload = files.slice(0, availableSlots);
    if (files.length > availableSlots) {
      setImageError(t('createJob.imageCountError', { count: MAX_JOB_IMAGES }));
    } else {
      setImageError(undefined);
    }

    for (const file of filesToUpload) {
      const fileError = validateImageFile(file);
      if (fileError) {
        setImageError(fileError);
        continue;
      }

      const localId = createImageId();
      const previewUrl = URL.createObjectURL(file);
      const uploadedAt = new Date().toISOString();

      setFormData((prev) => ({
        ...prev,
        images: [
          ...prev.images,
          {
            id: localId,
            previewUrl,
            uploadedUrl: '',
            uploadedAt,
            status: 'uploading',
            origin: 'new',
            fileName: file.name,
            file
          }
        ]
      }));

      try {
        const result = await uploadJobImageMutation.mutateAsync({ file, subfolder: 'jobs' });
        setFormData((prev) => ({
          ...prev,
          images: prev.images.map((image) =>
            image.id === localId
              ? {
                  ...image,
                  previewUrl: result.url,
                  uploadedUrl: result.url,
                  status: 'ready',
                  file: undefined,
                  errorMessage: undefined
                }
              : image
          )
        }));
        URL.revokeObjectURL(previewUrl);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : t('createJob.errorUploadingImage');
        setFormData((prev) => ({
          ...prev,
          images: prev.images.map((image) =>
            image.id === localId
              ? {
                  ...image,
                  status: 'failed',
                  errorMessage,
                  file
                }
              : image
          )
        }));
        setImageError(errorMessage);
      }
    }
  };

  const handleRemoveImage = (imageId: string) => {
    setFormData((prev) => {
      const nextImages = prev.images.filter((image) => {
        if (image.id === imageId) {
          revokePreviewUrl(image);
          return false;
        }
        return true;
      });

      return { ...prev, images: nextImages };
    });
    setImageError(undefined);
  };

  const handleMoveImage = (imageId: string, direction: 'up' | 'down') => {
    setFormData((prev) => {
      const currentIndex = prev.images.findIndex((image) => image.id === imageId);
      if (currentIndex < 0) return prev;

      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= prev.images.length) return prev;

      const nextImages = [...prev.images];
      const [movedImage] = nextImages.splice(currentIndex, 1);
      nextImages.splice(targetIndex, 0, movedImage);

      return { ...prev, images: nextImages };
    });
  };

  const handleRetryImage = async (imageId: string) => {
    const targetImage = formData.images.find((image) => image.id === imageId);
    if (!targetImage?.file) {
      setImageError(t('createJob.errorUploadingImage'));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      images: prev.images.map((image) => (image.id === imageId ? { ...image, status: 'uploading', errorMessage: undefined } : image))
    }));

    try {
      const result = await uploadJobImageMutation.mutateAsync({ file: targetImage.file, subfolder: 'jobs' });
      setFormData((prev) => ({
        ...prev,
        images: prev.images.map((image) =>
          image.id === imageId
            ? {
                ...image,
                previewUrl: result.url,
                uploadedUrl: result.url,
                status: 'ready',
                file: undefined,
                errorMessage: undefined
              }
            : image
        )
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t('createJob.errorUploadingImage');
      setFormData((prev) => ({
        ...prev,
        images: prev.images.map((image) => (image.id === imageId ? { ...image, status: 'failed', errorMessage } : image))
      }));
      setImageError(errorMessage);
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof CreateJobFormData, string>> = {};

    if (step === 0) {
      if (!formData.title.trim()) newErrors.title = t('createJob.validation.titleRequired');
      if (!formData.jobIndustryId) newErrors.jobIndustryId = t('createJob.validation.industryRequired');
      if (!formData.jobFunctionId) newErrors.jobFunctionId = t('createJob.validation.functionRequired');
      if (!formData.jobExperienceLevelId) newErrors.jobExperienceLevelId = t('createJob.validation.levelRequired');
      if (isRichTextEmpty(formData.description)) newErrors.description = t('createJob.validation.descriptionRequired');
    } else if (step === 1) {
      if (isRichTextEmpty(formData.requirements)) newErrors.requirements = t('createJob.validation.requirementsRequired');
      if (isRichTextEmpty(formData.benefits)) newErrors.benefits = t('createJob.validation.benefitsRequired');
      if (!formData.deadline) newErrors.deadline = t('createJob.validation.deadlineRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    if (formData.images.some((image) => image.status === 'uploading')) {
      setImageError(t('createJob.errorUploadingImage'));
      return;
    }

    onSubmit(formData);
  };

  const handleReset = () => {
    formData.images.forEach((image) => revokePreviewUrl(image));
    setActiveStep(0);
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setImageError(undefined);
  };

  const handleDialogClose = () => {
    handleReset();
    onClose();
  };

  const getIndustryLabel = (value: string) => industries.find((i) => i.value === value)?.label ?? value;
  const getFunctionLabel = (value: string) => jobFunctions.find((f) => f.value === value)?.label ?? value;
  const getProvinceLabel = (value: string) => provinces.find((p) => p.value === value)?.label ?? value;
  const isPageMode = mode === 'page';

  const headerContent = (
    <>
      <Typography variant="h5" fontWeight={700}>
        {dialogTitle || t('createJob.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {t('createJob.step', { current: activeStep + 1, total: STEP_LABELS.length, label: STEP_LABELS[activeStep] })}
      </Typography>
    </>
  );

  const stepContent = (
    <>
      {/* Step 1: Thông tin cơ bản */}
      {activeStep === 0 && (
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label={t('createJob.company')}
            value={formData.company}
            fullWidth
            size="small"
            slotProps={{ input: { readOnly: true } }}
            sx={{ '& .MuiInputBase-input': { color: 'text.secondary', bgcolor: 'action.hover' } }}
          />

          <TextField
            label={t('createJob.jobTitle')}
            placeholder={t('createJob.jobTitlePlaceholder')}
            value={formData.title}
            onChange={handleChange('title')}
            error={!!errors.title}
            helperText={errors.title}
            required
            fullWidth
            size="small"
          />

          <Stack direction="row" spacing={2}>
            <FormControl fullWidth size="small" error={!!errors.jobIndustryId} required>
              <InputLabel>{t('createJob.industry')}</InputLabel>
              <Select value={formData.jobIndustryId} onChange={handleSelectChange('jobIndustryId')} label={t('createJob.industry')}>
                {industries.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.jobIndustryId && <FormHelperText>{errors.jobIndustryId}</FormHelperText>}
            </FormControl>

            <FormControl fullWidth size="small" error={!!errors.jobFunctionId} required>
              <InputLabel>{t('createJob.function')}</InputLabel>
              <Select value={formData.jobFunctionId} onChange={handleSelectChange('jobFunctionId')} label={t('createJob.function')}>
                {jobFunctions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.jobFunctionId && <FormHelperText>{errors.jobFunctionId}</FormHelperText>}
            </FormControl>
          </Stack>

          <Stack direction="row" spacing={2}>
            <FormControl fullWidth size="small" error={!!errors.jobType} required>
              <InputLabel>{t('createJob.jobType')}</InputLabel>
              <Select value={formData.jobType} onChange={handleSelectChange('jobType')} label={t('createJob.jobType')}>
                {jobTypes.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.jobType && <FormHelperText>{errors.jobType}</FormHelperText>}
            </FormControl>

            <FormControl fullWidth size="small" error={!!errors.jobExperienceLevelId} required>
              <InputLabel>{t('createJob.experienceLevel')}</InputLabel>
              <Select
                value={formData.jobExperienceLevelId}
                onChange={handleSelectChange('jobExperienceLevelId')}
                label={t('createJob.experienceLevel')}
              >
                {experienceLevels.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.jobExperienceLevelId && <FormHelperText>{errors.jobExperienceLevelId}</FormHelperText>}
            </FormControl>
          </Stack>

          <Stack direction="row" spacing={2}>
            <FormControl fullWidth size="small" error={!!errors.provinceId}>
              <InputLabel>{t('createJob.province')}</InputLabel>
              <Select value={formData.provinceId} onChange={handleSelectChange('provinceId')} label={t('createJob.province')}>
                {provinces.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.provinceId && <FormHelperText>{errors.provinceId}</FormHelperText>}
            </FormControl>

            <TextField
              label={t('createJob.address')}
              placeholder={t('createJob.addressPlaceholder')}
              value={formData.address}
              onChange={handleChange('address')}
              error={!!errors.address}
              helperText={errors.address}
              fullWidth
              size="small"
            />
          </Stack>

          <Stack direction="row" spacing={2} alignItems="flex-start">
            <TextField
              label={t('createJob.salaryMin')}
              type="number"
              value={formData.salaryMin}
              onChange={handleChange('salaryMin')}
              error={!!errors.salaryMin}
              helperText={errors.salaryMin}
              fullWidth
              size="small"
            />
            <TextField
              label={t('createJob.salaryMax')}
              type="number"
              value={formData.salaryMax}
              onChange={handleChange('salaryMax')}
              error={!!errors.salaryMax}
              helperText={errors.salaryMax}
              fullWidth
              size="small"
            />
            <FormControl sx={{ minWidth: 100 }} size="small">
              <InputLabel>{t('createJob.currency')}</InputLabel>
              <Select value={formData.currencyId} onChange={handleSelectChange('currencyId')} label={t('createJob.currency')}>
                {currencies.map((opt: { value: string; label: string }) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <RichTextEditor
            label={t('createJob.description')}
            placeholder={t('createJob.descriptionPlaceholder')}
            value={formData.description}
            onChange={handleRichTextChange('description')}
            error={!!errors.description}
            helperText={errors.description}
            required
          />

          <JobImagesField
            images={formData.images}
            onAddFiles={handleAddImageFiles}
            onRemove={handleRemoveImage}
            onMove={handleMoveImage}
            onRetry={handleRetryImage}
            error={imageError}
            isUploading={formData.images.some((image) => image.status === 'uploading')}
            maxImages={MAX_JOB_IMAGES}
          />
        </Stack>
      )}

      {/* Step 2: Yêu cầu & Quyền lợi */}
      {activeStep === 1 && (
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <RichTextEditor
            label={t('createJob.requirements')}
            placeholder={t('createJob.requirementsPlaceholder')}
            value={formData.requirements}
            onChange={handleRichTextChange('requirements')}
            error={!!errors.requirements}
            helperText={errors.requirements}
            required
          />

          <RichTextEditor
            label={t('createJob.benefits')}
            placeholder={t('createJob.benefitsPlaceholder')}
            value={formData.benefits}
            onChange={handleRichTextChange('benefits')}
            error={!!errors.benefits}
            helperText={errors.benefits}
            required
          />

          <Stack direction="row" spacing={2}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('createJob.applicationMethod')}</InputLabel>
              <Select
                value={formData.applicationMethod}
                onChange={handleSelectChange('applicationMethod')}
                label={t('createJob.applicationMethod')}
              >
                <MenuItem value="internal">{t('createJob.methodInternal')}</MenuItem>
                <MenuItem value="external">{t('createJob.methodExternal')}</MenuItem>
                <MenuItem value="email">{t('createJob.methodEmail')}</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label={t('createJob.deadline')}
              type="date"
              value={formData.deadline}
              onChange={handleChange('deadline')}
              error={!!errors.deadline}
              helperText={errors.deadline}
              required
              fullWidth
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>

          <TextField
            label={t('createJob.publishDate')}
            type="datetime-local"
            value={formData.publishDate}
            onChange={handleChange('publishDate')}
            error={!!errors.publishDate}
            helperText={errors.publishDate}
            fullWidth
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
          />
          {formData.applicationMethod === 'external' && (
            <TextField
              label={t('createJob.applicationUrl')}
              placeholder="https://company.com/jobs/apply"
              value={formData.applicationUrl}
              onChange={handleChange('applicationUrl')}
              error={!!errors.applicationUrl}
              helperText={errors.applicationUrl}
              fullWidth
              size="small"
            />
          )}

          {formData.applicationMethod === 'email' && (
            <TextField
              label={t('createJob.applicationEmail')}
              placeholder="hr@company.com"
              value={formData.applicationEmail}
              onChange={handleChange('applicationEmail')}
              error={!!errors.applicationEmail}
              helperText={errors.applicationEmail}
              fullWidth
              size="small"
            />
          )}
        </Stack>
      )}

      {/* Step 3: Xác nhận */}
      {activeStep === 2 && (
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {t('createJob.reviewBeforeSubmit')}
          </Typography>

          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: formData.publishDate ? alpha(theme.palette.info.main, 0.1) : alpha(theme.palette.success.main, 0.1),
              border: '1px solid',
              borderColor: formData.publishDate ? theme.palette.info.light : theme.palette.success.light
            }}
          >
            {formData.publishDate ? (
              <Typography variant="caption" sx={{ color: 'info.dark', lineHeight: 1.6, display: 'block' }}>
                <strong>{t('createJob.scheduledPublish')}:</strong> {t('createJob.scheduledPublishDescription')}
              </Typography>
            ) : (
              <Typography variant="caption" sx={{ color: 'success.dark', lineHeight: 1.6, display: 'block' }}>
                <strong>{t('createJob.publishImmediately')}:</strong> {t('createJob.publishImmediateDescription')}
              </Typography>
            )}
          </Box>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Stack spacing={1.5}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('createJob.company')}
                </Typography>
                <Typography variant="body2">{formData.company}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('createJob.jobTitle')}
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {formData.title}
                </Typography>
              </Box>
              <Stack direction="row" spacing={4}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('createJob.industry')}
                  </Typography>
                  <Typography variant="body2">
                    {getIndustryLabel(formData.jobIndustryId)} • {getFunctionLabel(formData.jobFunctionId)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('createJob.province')}
                  </Typography>
                  <Typography variant="body2">{getProvinceLabel(formData.provinceId)}</Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={4}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('createJob.salaryMin')} - {t('createJob.salaryMax')}
                  </Typography>
                  <Typography variant="body2">
                    {formData.salaryMin}–{formData.salaryMax}{' '}
                    {currencies.find((c: { value: string; label: string }) => c.value === formData.currencyId)?.label ?? ''}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('createJob.deadline')}
                  </Typography>
                  <Typography variant="body2">{formData.deadline}</Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={4}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {t('createJob.publishDate')}
                  </Typography>
                  <Typography variant="body2">
                    {formData.publishDate ? formatPublishDateForDisplay(formData.publishDate) : t('createJob.publishImmediately')}
                  </Typography>
                </Box>
              </Stack>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('createJob.description')}
                </Typography>
                <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.description }} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('createJob.requirements')}
                </Typography>
                <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.requirements }} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('createJob.benefits')}
                </Typography>
                <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.benefits }} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t('createJob.images')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formData.images.length > 0
                    ? t('createJob.imagesSubtitle', { count: formData.images.length })
                    : t('createJob.imagesEmpty')}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Stack>
      )}
    </>
  );

  const footerActions = (
    <>
      {activeStep > 0 && (
        <Button onClick={handleBack} startIcon={<ArrowBack />} sx={{ mr: 'auto' }}>
          {t('createJob.back')}
        </Button>
      )}
      <Box sx={{ flex: activeStep === 0 ? 1 : 'none' }} />
      {activeStep < STEP_LABELS.length - 1 ? (
        <Button variant="contained" onClick={handleNext} endIcon={<ArrowForward />}>
          {t('createJob.next')}
        </Button>
      ) : (
        <Button
          variant="contained"
          onClick={handleSubmit}
          color={formData.publishDate ? 'primary' : 'success'}
          disabled={formData.images.some((image) => image.status === 'uploading')}
        >
          {submitLabel || (formData.publishDate ? t('createJob.submitScheduled') : t('createJob.submitImmediate'))}
        </Button>
      )}
    </>
  );

  if (isPageMode) {
    return (
      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Box sx={{ p: { xs: 2, md: 3 }, pb: 0, position: 'relative' }}>
          {headerContent}
          <IconButton onClick={handleDialogClose} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
            <Close />
          </IconButton>
        </Box>
        <Box sx={{ px: { xs: 2, md: 3 }, pt: 3 }}>{stepContent}</Box>
        <Stack direction="row" alignItems="center" sx={{ px: { xs: 2, md: 3 }, pb: 2.5, pt: 2 }}>
          {footerActions}
        </Stack>
      </Paper>
    );
  }

  return (
    <Dialog open={open} onClose={handleDialogClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3, overflow: 'visible' } }}>
      <DialogTitle sx={{ pb: 0, pr: 6 }}>
        {headerContent}
        <IconButton onClick={handleDialogClose} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>{stepContent}</DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>{footerActions}</DialogActions>
    </Dialog>
  );
};

export default CreateJobDialog;
