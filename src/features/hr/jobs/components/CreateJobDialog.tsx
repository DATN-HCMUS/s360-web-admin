import { useState, useEffect, useMemo } from 'react';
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

import { useJobFilterOptions } from 'features/hr/jobs';
import { useAppSelector } from 'app/store/hooks';
import RichTextEditor, { isRichTextEmpty } from 'components/third-party/RichTextEditor';
import { isoToDatetimeLocal, formatPublishDateForDisplay } from '../utils/publishDateUtils';
import { useTranslation } from 'shared/hooks';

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
  publishDate: ''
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
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<CreateJobFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});

  const STEP_LABELS = [t('createJob.stepBasicInfo'), t('createJob.stepRequirements'), t('createJob.stepConfirm')];

  const { data: filterOptionsData } = useJobFilterOptions();
  const filterFields = filterOptionsData?.filters ?? [];
  const industryFunctionMappings = filterOptionsData?.taxonomy?.industryFunctions ?? [];

  const mappedFunctionIdsByIndustry = useMemo(() => {
    const mapping = new Map<string, Set<string>>();

    industryFunctionMappings.forEach((item) => {
      if (!mapping.has(item.industryId)) {
        mapping.set(item.industryId, new Set<string>());
      }
      mapping.get(item.industryId)?.add(item.functionId);
    });

    return mapping;
  }, [industryFunctionMappings]);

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

  const filteredJobFunctions = useMemo(() => {
    if (!formData.jobIndustryId) {
      return [];
    }

    const allowedFunctionIds = mappedFunctionIdsByIndustry.get(formData.jobIndustryId);

    if (!allowedFunctionIds || allowedFunctionIds.size === 0) {
      return [];
    }

    const mappedOptions = jobFunctions.filter((option) => allowedFunctionIds.has(option.value));

    // Keep current value visible for legacy jobs that may not follow the new taxonomy yet.
    if (formData.jobFunctionId && !allowedFunctionIds.has(formData.jobFunctionId)) {
      const selectedOption = jobFunctions.find((option) => option.value === formData.jobFunctionId);
      if (selectedOption) {
        return [...mappedOptions, selectedOption];
      }
    }

    return mappedOptions;
  }, [formData.jobIndustryId, formData.jobFunctionId, jobFunctions, mappedFunctionIdsByIndustry]);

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

    setFormData((prev) => ({ ...prev, ...dataToSet }));
  }, [initialData, open]);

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
    const nextValue = e.target.value;

    if (field === 'jobIndustryId') {
      setFormData((prev) => {
        return {
          ...prev,
          jobIndustryId: nextValue,
          jobFunctionId: prev.jobIndustryId === nextValue ? prev.jobFunctionId : ''
        };
      });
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
    onSubmit(formData);
  };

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
              <Select
                value={formData.jobFunctionId}
                onChange={handleSelectChange('jobFunctionId')}
                label={t('createJob.function')}
                disabled={!formData.jobIndustryId}
              >
                {filteredJobFunctions.map((opt) => (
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
            label="Publish Date & Time (Optional)"
            type="datetime-local"
            value={formData.publishDate}
            onChange={handleChange('publishDate')}
            error={!!errors.publishDate}
            helperText={errors.publishDate || 'Leave empty to publish immediately. Job will be hidden until the specified date and time.'}
            fullWidth
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'info.lighter',
              border: '1px solid',
              borderColor: 'info.light'
            }}
          >
            <Typography variant="caption" display="block" sx={{ fontWeight: 600, color: 'info.dark', mb: 0.75 }}>
              💡 How Publish Date Works
            </Typography>
            <Typography variant="caption" sx={{ color: 'info.dark', lineHeight: 1.6, display: 'block' }}>
              • Job is <strong>created immediately</strong> in HR dashboard
              <br />• Job <strong>remains hidden</strong> from students until publish date/time is reached
              <br />• Leave empty to make job <strong>visible immediately</strong> on public job board
            </Typography>
          </Box>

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
                <strong>📅 Create & Schedule Job:</strong> Job will be created and saved to HR dashboard. It will remain hidden and only
                visible on the public job board starting from the scheduled publish date.
              </Typography>
            ) : (
              <Typography variant="caption" sx={{ color: 'success.dark', lineHeight: 1.6, display: 'block' }}>
                <strong>✓ Publish Job Immediately:</strong> Job will be created and published to the public job board instantly for students
                to see.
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
                    Ngành nghề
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
                    Publish Date & Time
                  </Typography>
                  <Typography variant="body2">{formatPublishDateForDisplay(formData.publishDate)}</Typography>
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
                  Quyền lợi
                </Typography>
                <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.benefits }} />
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
        <Button variant="contained" onClick={handleSubmit} color={formData.publishDate ? 'primary' : 'success'}>
          {submitLabel || (formData.publishDate ? 'Create Job' : 'Publish Job')}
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
