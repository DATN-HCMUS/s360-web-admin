import { useTranslation } from 'react-i18next';
import { alpha } from '@mui/material/styles';
import { useRef, useState } from 'react';
import { Button, Card, CircularProgress, LinearProgress, MenuItem, Stack, TextField, Typography, IconButton, Tooltip } from '@mui/material';
import { ArrowForwardRounded, CloudUpload, Description as DescriptionIcon, OpenInNew, DeleteOutline } from '@mui/icons-material';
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
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert(t('onboarding.fileTooLarge', 'Kích thước file tối đa là 10MB.'));
      if (fileInputRef.current) fileInputRef.current.value = '';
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
      alert(t('onboarding.uploadFailed', 'Tải file thất bại. Vui lòng thử lại.'));
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card
      elevation={0}
      sx={(theme) => ({
        p: { xs: 3, sm: 4 },
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: `0 20px 40px -12px ${alpha(theme.palette.common.black, 0.08)}`
      })}
    >
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight={800}>
            {t('onboarding.createCompanyTitle', 'Đăng ký hồ sơ công ty')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('onboarding.createCompanySub', 'Tạo hồ sơ mới và bắt đầu tuyển dụng ngay sau khi được duyệt')}
          </Typography>
        </Stack>

        <Stack spacing={2.5}>
          <TextField
            label={t('onboarding.companyName', 'Tên công ty / Tổ chức')}
            required
            fullWidth
            placeholder="VD: Công ty Cổ phần Công nghệ ABC"
            value={createForm.name}
            onChange={(e) => onFieldChange('name', e.target.value)}
          />

          <TextField
            select
            label={t('onboarding.industry', 'Lĩnh vực hoạt động')}
            required
            fullWidth
            value={createForm.jobIndustryId}
            onChange={(e) => onFieldChange('jobIndustryId', e.target.value)}
          >
            {industries.map((ind) => (
              <MenuItem key={ind.id} value={ind.id}>
                {ind.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label={t('onboarding.companyTaxCode', 'Mã số thuế')}
            fullWidth
            placeholder="VD: 0101234567"
            value={createForm.taxCode}
            onChange={(e) => onFieldChange('taxCode', e.target.value)}
          />

          <Stack spacing={1}>
            <Typography variant="caption" color="text.secondary">
              {t('onboarding.businessLicense', 'Giấy phép kinh doanh (PDF, JPG, PNG)')}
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
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={(theme) => ({
                  p: 1.5,
                  borderRadius: 2.5,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: alpha(theme.palette.success.main, 0.05)
                })}
              >
                <DescriptionIcon color="success" sx={{ fontSize: 28 }} />
                <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap sx={{ color: 'text.primary' }}>
                    {createForm.businessLicenseUrl.split('/').pop() || 'Giấy phép kinh doanh'}
                  </Typography>
                  <Typography variant="caption" color="success.main" fontWeight={600}>
                    {t('onboarding.uploadedFileSuccess', 'Đã tải lên • Sẵn sàng xem')}
                  </Typography>
                </Stack>
                <Tooltip title={t('common.viewFile', 'Xem file đính kèm')}>
                  <IconButton
                    component="a"
                    href={createForm.businessLicenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="small"
                    color="primary"
                    sx={(theme) => ({
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) }
                    })}
                  >
                    <OpenInNew fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={t('common.delete', 'Xóa file')}>
                  <IconButton
                    onClick={() => {
                      onFieldChange('businessLicenseUrl', '');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    size="small"
                    color="error"
                    sx={(theme) => ({
                      bgcolor: alpha(theme.palette.error.main, 0.1),
                      '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.2) }
                    })}
                  >
                    <DeleteOutline fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : (
              <Button
                variant="outlined"
                fullWidth
                size="large"
                startIcon={isUploading ? <CircularProgress size={16} /> : <CloudUpload />}
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                sx={{ borderRadius: 2.5, py: 1.5 }}
              >
                {isUploading
                  ? t('onboarding.uploading', 'Đang tải lên...')
                  : t('onboarding.uploadLicense', 'Chọn file giấy phép kinh doanh')}
              </Button>
            )}
            {isUploading && <LinearProgress sx={{ borderRadius: 1 }} />}
          </Stack>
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
