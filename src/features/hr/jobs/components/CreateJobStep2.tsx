import { Box, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography, type SelectChangeEvent } from '@mui/material';
import RichTextEditor from 'components/third-party/RichTextEditor';
import { useTranslation } from 'shared/hooks';
import type { CreateJobFormData } from '../model/createJobTypes';

interface CreateJobStep2Props {
  formData: CreateJobFormData;
  errors: Partial<Record<keyof CreateJobFormData, string>>;
  onTextChange: (field: keyof CreateJobFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string>) => void;
  onRichTextChange: (field: keyof CreateJobFormData) => (value: string) => void;
}

export default function CreateJobStep2({ formData, errors, onTextChange, onSelectChange, onRichTextChange }: CreateJobStep2Props) {
  const { t } = useTranslation();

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

      <Stack direction="row" spacing={2}>
        <FormControl fullWidth size="small">
          <InputLabel>{t('createJob.applicationMethod')}</InputLabel>
          <Select value={formData.applicationMethod} onChange={onSelectChange('applicationMethod')} label={t('createJob.applicationMethod')}>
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
        label="Ngày giờ đăng (tùy chọn)"
        type="datetime-local"
        value={formData.publishDate}
        onChange={onTextChange('publishDate')}
        error={!!errors.publishDate}
        helperText={errors.publishDate || 'Để trống để đăng ngay. Tin tuyển dụng sẽ được ẩn cho tới thời điểm đã chọn.'}
        fullWidth
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'info.lighter', border: '1px solid', borderColor: 'info.light' }}>
        <Typography variant="caption" display="block" sx={{ fontWeight: 600, color: 'info.dark', mb: 0.75 }}>
          💡 Cách hoạt động của ngày giờ đăng
        </Typography>
        <Typography variant="caption" sx={{ color: 'info.dark', lineHeight: 1.6, display: 'block' }}>
          • Tin tuyển dụng được <strong>tạo ngay lập tức</strong> trong trang quản trị HR
          <br />• Tin tuyển dụng sẽ <strong>được ẩn</strong> với ứng viên cho đến khi đến thời điểm đăng
          <br />• Để trống nếu muốn tin tuyển dụng <strong>hiển thị ngay</strong> trên bảng tin công khai
        </Typography>
      </Box>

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
          placeholder="hr@company.com"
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
