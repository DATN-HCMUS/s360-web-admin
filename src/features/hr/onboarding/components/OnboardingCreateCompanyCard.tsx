import { useTranslation } from 'react-i18next';
import { alpha } from '@mui/material/styles';
import { useRef, useState } from 'react';
import { Button, Card, CircularProgress, LinearProgress, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { ArrowForwardRounded, CloudUpload } from '@mui/icons-material';
import type { CreateOnboardingCompanyInput } from '../index';

interface Industry {
  id: string;
  name: string;
}

interface OnboardingCreateCompanyCardProps {
  industries: Industry[];
  createForm: CreateOnboardingCompanyInput;
  onFieldChange: (field: keyof CreateOnboardingCompanyInput, value: string) => void;
  onSubmit: () => void;
  createMutation: { isPending: boolean };
}

export default function OnboardingCreateCompanyCard({
  industries,
  createForm,
  onFieldChange,
  onSubmit,
  createMutation
}: OnboardingCreateCompanyCardProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert(t('onboarding.invalidFileType', 'Chỉ chấp nhận file PDF, JPG, PNG, hoặc WebP.'));
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { default: apiClient } = await import('shared/api/client');
      const { data: response } = await apiClient.post<{ data: { url: string } }>('/admin/hr/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const uploadedUrl = response?.data?.url ?? '';
      onFieldChange('businessLicenseUrl', uploadedUrl);
    } catch (err) {
      console.error('File upload failed:', err);
      alert(t('onboarding.uploadError', 'Tải file thất bại. Vui lòng thử lại.'));
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card elevation={2} sx={{ mt: 3, overflow: 'hidden', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Paper
        square
        elevation={0}
        sx={(theme) => ({
          background: `linear-gradient(135deg, ${theme.palette.secondary.dark} 0%, ${theme.palette.primary.main} 100%)`,
          py: 2.5,
          px: 3,
          color: 'common.white'
        })}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          {t('onboarding.createTitle', 'Tạo công ty mới')}
        </Typography>
        <Typography variant="caption" sx={{ color: alpha('#fff', 0.8) }}>
          {t('onboarding.createSubtitle', 'Nếu công ty của bạn mới, hãy điền các thông tin cơ bản để bắt đầu.')}
        </Typography>
      </Paper>

      <Stack sx={{ p: 3 }} spacing={2}>
        <TextField
          label={t('onboarding.companyName', 'Tên công ty')}
          value={createForm.name}
          onChange={(e) => onFieldChange('name', e.target.value)}
          fullWidth
          required
        />
        <TextField
          select
          label={t('onboarding.jobIndustry', 'Ngành nghề')}
          value={createForm.jobIndustryId}
          onChange={(e) => onFieldChange('jobIndustryId', e.target.value)}
          fullWidth
          required
        >
          {industries.map((ind) => (
            <MenuItem key={ind.id} value={ind.id}>
              {ind.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label={t('onboarding.contactEmail', 'Email liên hệ')}
          value={createForm.contactEmail ?? ''}
          onChange={(e) => onFieldChange('contactEmail', e.target.value)}
          fullWidth
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label={t('onboarding.contactPhone', 'Số điện thoại liên hệ')}
            value={createForm.contactPhone ?? ''}
            onChange={(e) => onFieldChange('contactPhone', e.target.value)}
            fullWidth
          />
          <TextField
            label={t('onboarding.website', 'Website')}
            value={createForm.websiteUrl ?? ''}
            onChange={(e) => onFieldChange('websiteUrl', e.target.value)}
            fullWidth
          />
        </Stack>
        <TextField
          label={t('onboarding.address', 'Địa chỉ')}
          value={createForm.address ?? ''}
          onChange={(e) => onFieldChange('address', e.target.value)}
          fullWidth
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label={t('onboarding.taxCode', 'Mã số thuế')}
            value={createForm.taxCode ?? ''}
            onChange={(e) => onFieldChange('taxCode', e.target.value)}
            fullWidth
            helperText={t('onboarding.taxCodeHelp', 'Bắt buộc trước khi gửi duyệt.')}
          />
        </Stack>
        {/* Business License File Upload */}
        <Stack spacing={1}>
          <Typography variant="caption" color="text.secondary">
            {t('onboarding.businessLicense', 'Giấy phép kinh doanh')}
            <Typography component="span" color="error">
              {' '}
              *
            </Typography>
            {` — ${t('onboarding.businessLicenseHelp', 'Bắt buộc trước khi gửi duyệt.')}`}
          </Typography>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            style={{ display: 'none' }}
            onChange={handleFileUpload}
          />
          {createForm.businessLicenseUrl ? (
            <Stack direction="row" alignItems="center" spacing={1} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
              <Typography variant="body2" sx={{ flex: 1, wordBreak: 'break-all' }} color="success.main" fontWeight={500}>
                {t('onboarding.fileUploaded', 'File đã tải lên')}:{' '}
                {createForm.businessLicenseUrl.split('/').pop()?.substring(0, 40) || 'file'}
              </Typography>
              <Button
                size="small"
                color="error"
                onClick={() => {
                  onFieldChange('businessLicenseUrl', '');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
              >
                {t('onboarding.removeFile', 'Xóa')}
              </Button>
            </Stack>
          ) : (
            <Button
              variant="outlined"
              startIcon={isUploading ? <CircularProgress size={16} /> : <CloudUpload />}
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              sx={{ borderRadius: 3 }}
            >
              {isUploading
                ? t('onboarding.uploading', 'Đang tải lên...')
                : t('onboarding.uploadLicense', 'Tải giấy phép kinh doanh (PDF/JPG/PNG)')}
            </Button>
          )}
          {isUploading && <LinearProgress sx={{ borderRadius: 1 }} />}
        </Stack>
        <Button
          variant="contained"
          disabled={createMutation.isPending}
          endIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <ArrowForwardRounded />}
          onClick={onSubmit}
        >
          {createMutation.isPending ? t('onboarding.creating', 'Đang tạo') : t('onboarding.createAction', 'Tạo công ty')}
        </Button>
      </Stack>
    </Card>
  );
}
