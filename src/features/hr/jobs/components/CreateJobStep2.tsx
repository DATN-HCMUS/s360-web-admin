import { Box, Chip, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Autocomplete, Button, type SelectChangeEvent } from '@mui/material';
import { AutoFixHigh } from '@mui/icons-material';
import RichTextEditor from 'components/third-party/RichTextEditor';
import { useTranslation } from 'shared/hooks';
import type { CreateJobFormData, SelectOption } from '../model/createJobTypes';

interface CreateJobStep2Props {
  formData: CreateJobFormData;
  errors: Partial<Record<keyof CreateJobFormData, string>>;
  skillsOptions: SelectOption[];
  onTextChange: (field: keyof CreateJobFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string>) => void;
  onMultiSelectChange: (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string[]>) => void;
  onRichTextChange: (field: keyof CreateJobFormData) => (value: string) => void;
}

export default function CreateJobStep2({ formData, errors, skillsOptions, onTextChange, onSelectChange, onMultiSelectChange, onRichTextChange }: CreateJobStep2Props) {
  const { t } = useTranslation();

  const hasAnyText =
    (formData.description && formData.description.replace(/<[^>]*>/g, '').trim().length > 0) ||
    (formData.requirements && formData.requirements.replace(/<[^>]*>/g, '').trim().length > 0) ||
    (formData.benefits && formData.benefits.replace(/<[^>]*>/g, '').trim().length > 0);

  const handleExtractSkills = () => {
    const combinedHtml = [formData.description || '', formData.requirements || '', formData.benefits || ''].join(' ');
    if (combinedHtml.replace(/<[^>]*>/g, '').trim().length === 0) return;

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = combinedHtml;
    const plainText = (tempDiv.textContent || tempDiv.innerText || '').toLowerCase();

    const matchedSkillIds: string[] = [];
    skillsOptions.forEach((skill) => {
      const skillName = skill.label.toLowerCase().trim();
      if (skillName.length < 2) return;

      const escaped = skillName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(
        `(^|[^a-zA-Z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ])` +
        escaped +
        `($|[^a-zA-Z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ])`,
        'i'
      );
      if (regex.test(plainText)) matchedSkillIds.push(skill.value);
    });

    if (matchedSkillIds.length > 0) {
      const mergedIds = Array.from(new Set([...(formData.skillIds || []), ...matchedSkillIds]));
      onMultiSelectChange('skillIds')({ target: { value: mergedIds } } as any);
    }
  };

  return (
    <Stack spacing={2.5} sx={{ mt: 1 }}>
      <RichTextEditor
        label={t('createJob.requirements')}
        placeholder={t('createJob.requirementsPlaceholder')}
        value={formData.requirements}
        onChange={onRichTextChange('requirements')}
        error={!!errors.requirements}
        helperText={errors.requirements}
        required
      />

      <RichTextEditor
        label={t('createJob.benefits')}
        placeholder={t('createJob.benefitsPlaceholder')}
        value={formData.benefits}
        onChange={onRichTextChange('benefits')}
        error={!!errors.benefits}
        helperText={errors.benefits}
        required
      />

      {/* Skills section: immediately after benefits so recruiters can auto-extract */}
      {hasAnyText && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5, mb: -1 }}>
          <Button
            size="small"
            variant="outlined"
            color="primary"
            startIcon={<AutoFixHigh sx={{ fontSize: '16px !important' }} />}
            onClick={handleExtractSkills}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
          >
            {t('createJob.extractSkillsBtn', '✨ Gợi ý kỹ năng từ JD')}
          </Button>
        </Box>
      )}

      <Autocomplete
        multiple
        sx={{ mt: 1.5 }}
        options={skillsOptions}
        value={skillsOptions.filter((opt) => (formData.skillIds || []).includes(opt.value))}
        onChange={(_, newValue) => {
          onMultiSelectChange('skillIds')(newValue.map((v) => v.value) as any);
        }}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value.value}
        renderInput={(params) => (
          <TextField
            {...params}
            label={t('createJob.requiredSkills')}
            placeholder={formData.skillIds && formData.skillIds.length > 0 ? '' : t('createJob.requiredSkillsPlaceholder', 'Nhập hoặc chọn kỹ năng...')}
            size="small"
            error={!!errors.skillIds}
            helperText={errors.skillIds || t('createJob.skillsHint', 'Điền JD phía trên rồi bấm "Gợi ý kỹ năng từ JD" để tự động gợi ý')}
            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
          />
        )}
        renderTags={(tagValue, getTagProps) =>
          tagValue.map((option, index) => {
            const { key, ...tagProps } = getTagProps({ index });
            return <Chip key={option.value} label={option.label} size="small" {...tagProps} />;
          })
        }
      />

      <Stack direction="row" spacing={2}>
        <FormControl fullWidth size="small">
          <InputLabel>{t('createJob.applicationMethod')}</InputLabel>
          <Select
            value={formData.applicationMethod}
            onChange={onSelectChange('applicationMethod')}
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
          onChange={onTextChange('deadline')}
          error={!!errors.deadline}
          helperText={errors.deadline}
          required
          fullWidth
          size="small"
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>

      <TextField
        label={t('jobs.scheduleDate')}
        type="datetime-local"
        value={formData.publishDate}
        onChange={onTextChange('publishDate')}
        error={!!errors.publishDate}
        helperText={errors.publishDate || 'Để trống để đăng tuyển ngay. Công việc sẽ được ẩn cho tới thời điểm đã chọn.'}
        fullWidth
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
      />

      {formData.applicationMethod === 'external' && (
        <TextField
          label={t('createJob.applicationUrl')}
          placeholder="https://company.com/jobs/apply"
          value={formData.applicationUrl}
          onChange={onTextChange('applicationUrl')}
          error={!!errors.applicationUrl}
          helperText={errors.applicationUrl}
          fullWidth
          size="small"
        />
      )}

      {formData.applicationMethod === 'email' && (
        <TextField
          label={t('createJob.applicationEmail')}
          placeholder={t('jobs.emailPlaceholder')}
          value={formData.applicationEmail}
          onChange={onTextChange('applicationEmail')}
          error={!!errors.applicationEmail}
          helperText={errors.applicationEmail}
          fullWidth
          size="small"
        />
      )}
    </Stack>
  );
}
