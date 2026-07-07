import { FormControl, FormHelperText, InputLabel, MenuItem, Select, Stack, TextField, Radio, RadioGroup, FormControlLabel, FormLabel, type SelectChangeEvent } from '@mui/material';

import RichTextEditor from 'components/third-party/RichTextEditor';
import { useTranslation } from 'shared/hooks';
import type { CreateJobFormData, SelectOption } from '../model/createJobTypes';

interface CreateJobStep1Props {
  formData: CreateJobFormData;
  errors: Partial<Record<keyof CreateJobFormData, string>>;
  industries: SelectOption[];
  filteredJobFunctions: SelectOption[];
  experienceLevels: SelectOption[];
  provinces: SelectOption[];
  jobTypes: SelectOption[];
  currencies: SelectOption[];
  onTextChange: (field: keyof CreateJobFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string>) => void;
  onRichTextChange: (field: keyof CreateJobFormData) => (value: string) => void;
}

export default function CreateJobStep1({
  formData,
  errors,
  industries,
  filteredJobFunctions,
  experienceLevels,
  provinces,
  jobTypes,
  currencies,
  onTextChange,
  onSelectChange,
  onRichTextChange
}: CreateJobStep1Props) {
  const { t } = useTranslation();


  return (
    <Stack spacing={2.5} sx={{ mt: 3 }}>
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
        onChange={onTextChange('title')}
        error={!!errors.title}
        helperText={errors.title}
        required
        fullWidth
        size="small"
      />

      <Stack direction="row" spacing={2}>
        <FormControl fullWidth size="small" error={!!errors.jobIndustryId} required>
          <InputLabel>{t('createJob.industry')}</InputLabel>
          <Select value={formData.jobIndustryId} onChange={onSelectChange('jobIndustryId')} label={t('createJob.industry')}>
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
            onChange={onSelectChange('jobFunctionId')}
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
          <Select value={formData.jobType} onChange={onSelectChange('jobType')} label={t('createJob.jobType')}>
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
            onChange={onSelectChange('jobExperienceLevelId')}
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
        <FormControl fullWidth size="small" error={!!errors.provinceId} required>
          <InputLabel>{t('createJob.province')}</InputLabel>
          <Select value={formData.provinceId} onChange={onSelectChange('provinceId')} label={t('createJob.province')}>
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
          onChange={onTextChange('address')}
          error={!!errors.address}
          helperText={errors.address}
          fullWidth
          size="small"
        />
      </Stack>

      <RichTextEditor
        label={t('createJob.description')}
        placeholder={t('createJob.descriptionPlaceholder')}
        value={formData.description}
        onChange={onRichTextChange('description')}
        error={!!errors.description}
        helperText={errors.description}
        required
      />


      <FormControl component="fieldset">
        <FormLabel component="legend" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>{t('createJob.salaryType', 'Hình thức trả lương')}</FormLabel>
        <RadioGroup
          row
          value={formData.salaryType || 'negotiable'}
          onChange={(e) => onSelectChange('salaryType')({ target: { value: e.target.value } } as any)}
        >
          <FormControlLabel value="negotiable" control={<Radio size="small" />} label={t('jobInfo.negotiable', 'Thỏa thuận')} />
          <FormControlLabel value="range" control={<Radio size="small" />} label={t('createJob.salaryRange', 'Mức lương cụ thể')} />
        </RadioGroup>
      </FormControl>

      {formData.salaryType === 'range' && (
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <TextField
            label={t('createJob.salaryMin')}
            value={formData.salaryMin}
            onChange={onTextChange('salaryMin')}
            error={!!errors.salaryMin}
            helperText={errors.salaryMin}
            fullWidth
            size="small"
            slotProps={{
              htmlInput: {
                inputMode: 'numeric'
              }
            }}
          />
          <TextField
            label={t('createJob.salaryMax')}
            value={formData.salaryMax}
            onChange={onTextChange('salaryMax')}
            error={!!errors.salaryMax}
            helperText={errors.salaryMax}
            fullWidth
            size="small"
            slotProps={{
              htmlInput: {
                inputMode: 'numeric'
              }
            }}
          />
          <FormControl sx={{ minWidth: 100 }} size="small">
            <InputLabel>{t('createJob.currency')}</InputLabel>
            <Select value={formData.currencyId} onChange={onSelectChange('currencyId')} label={t('createJob.currency')}>
              {currencies.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      )}
    </Stack>
  );
}
