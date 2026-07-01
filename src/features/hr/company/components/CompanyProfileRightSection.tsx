/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef, useState } from 'react';
import {
  Button,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  IconButton,
  Tooltip
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Business as BusinessIcon,
  People as PeopleIcon,
  CalendarMonth as CalendarIcon,
  CloudUpload,
  Description as DescriptionIcon,
  Link as LinkIcon,
  WorkOutline as WorkIcon,
  Verified as VerifiedIcon,
  OpenInNew,
  DeleteOutline
} from '@mui/icons-material';
import { EMPLOYEE_COUNT_OPTIONS } from 'features/hr/company';
import type { UpdateCompanyProfileDto } from 'features/hr/company';
import type { CompanyProfile } from '../model/types';
import { SectionCard, InfoRow } from './ProfileComponents';
import { useTranslation } from 'shared/hooks';

function BusinessLicenseUploadField({
  currentUrl,
  onUploaded,
  onRemove
}: {
  currentUrl: string;
  onUploaded: (url: string) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert(t('companyProfile.invalidFileType', 'Vui lòng chọn file PDF, JPG, PNG hoặc WEBP'));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert(t('companyProfile.fileTooLarge', 'Kích thước file tối đa 10MB'));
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
      onUploaded(uploadedUrl);
    } catch (err) {
      console.error('File upload failed:', err);
      alert(t('companyProfile.uploadFailed', 'Tải file thất bại. Vui lòng thử lại.'));
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Stack spacing={1}>
      <Typography variant="caption" color="text.secondary">
        {t('companyProfile.businessLicense', 'Giấy phép kinh doanh')}
        <Typography component="span" color="error">
          {' '}
          *
        </Typography>
      </Typography>
      <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" style={{ display: 'none' }} onChange={handleFileUpload} />
      {currentUrl ? (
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
              {currentUrl.split('/').pop() || 'Giấy phép kinh doanh'}
            </Typography>
            <Typography variant="caption" color="success.main" fontWeight={600}>
              {t('companyProfile.uploadedFileSuccess', 'Đã tải lên • Sẵn sàng xem')}
            </Typography>
          </Stack>
          <Tooltip title={t('common.viewFile', 'Xem file đính kèm')}>
            <IconButton
              component="a"
              href={currentUrl}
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
              onClick={onRemove}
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
          startIcon={isUploading ? <CircularProgress size={16} /> : <CloudUpload />}
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          sx={{ borderRadius: 3 }}
        >
          {isUploading
            ? t('companyProfile.uploading', 'Đang tải lên...')
            : t('companyProfile.uploadBusinessLicense', 'Tải giấy phép kinh doanh (PDF/JPG/PNG)')}
        </Button>
      )}
      {isUploading && <LinearProgress sx={{ borderRadius: 1 }} />}
    </Stack>
  );
}

interface JobIndustry {
  id: string;
  name: string;
}

interface CompanyProfileRightSectionProps {
  company: CompanyProfile;
  formData: UpdateCompanyProfileDto;
  isEditing: boolean;
  industries: JobIndustry[];
  verificationStatusLabel: string;
  handleFieldChange: (field: keyof UpdateCompanyProfileDto, value: any) => void;
}

export default function CompanyProfileRightSection({
  company,
  formData,
  isEditing,
  industries,
  verificationStatusLabel,
  handleFieldChange
}: CompanyProfileRightSectionProps) {
  const { t } = useTranslation();
  const legalDocs = (formData.legalDocs ?? {}) as Record<string, string>;
  const legalDocsView = (company.legalDocs ?? {}) as Record<string, string>;

  return (
    <Stack spacing={2.5}>
      {/* Company Info */}
      <SectionCard
        icon={<BusinessIcon fontSize="small" />}
        title={t('companyProfile.companyInfo')}
        subtitle={t('companyProfile.companyInfoDesc')}
      >
        {isEditing ? (
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label={t('companyProfile.companyName')}
              value={formData.name || ''}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
            <FormControl fullWidth>
              <InputLabel id="industry-label">{t('companyProfile.industry')}</InputLabel>
              <Select
                labelId="industry-label"
                value={formData.jobIndustryId || ''}
                onChange={(e) => handleFieldChange('jobIndustryId', e.target.value)}
                label={t('companyProfile.industry')}
                sx={{ borderRadius: 3 }}
              >
                {industries.map((ind) => (
                  <MenuItem key={ind.id} value={ind.id}>
                    {ind.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel id="emp-count-label">{t('companyProfile.employeeCount')}</InputLabel>
              <Select
                labelId="emp-count-label"
                value={formData.employeeCount || ''}
                onChange={(e) => handleFieldChange('employeeCount', e.target.value)}
                label={t('companyProfile.employeeCount')}
                sx={{ borderRadius: 3 }}
              >
                {EMPLOYEE_COUNT_OPTIONS.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt} {t('companyProfile.employees')}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label={t('companyProfile.primaryDomain', 'Tên miền email chính')}
              value={formData.primaryDomain || ''}
              onChange={(e) => handleFieldChange('primaryDomain', e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
            <TextField
              fullWidth
              label={t('companyProfile.workingDays')}
              value={formData.workingDays || ''}
              onChange={(e) => handleFieldChange('workingDays', e.target.value)}
              placeholder={t('companyProfile.workingDaysPlaceholder')}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
          </Stack>
        ) : (
          <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
            <InfoRow icon={<BusinessIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.companyName')} value={company.name} />
            <InfoRow icon={<WorkIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.industry')} value={company.jobIndustry?.name} />
            <InfoRow
              icon={<VerifiedIcon sx={{ fontSize: 20 }} />}
              label={t('companyProfile.verificationStatus', 'Trạng thái xác minh')}
              value={verificationStatusLabel}
            />
            <InfoRow
              icon={<LinkIcon sx={{ fontSize: 20 }} />}
              label={t('companyProfile.primaryDomain', 'Tên miền email chính')}
              value={company.primaryDomain}
            />
            <InfoRow
              icon={<PeopleIcon sx={{ fontSize: 20 }} />}
              label={t('companyProfile.companySize')}
              value={company.employeeCount ? `${company.employeeCount} ${t('companyProfile.employees')}` : null}
            />
            <InfoRow icon={<CalendarIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.workingDays')} value={company.workingDays} />
          </Stack>
        )}
      </SectionCard>

      {/* Legal Docs */}
      <SectionCard
        icon={<DescriptionIcon fontSize="small" />}
        title={t('companyProfile.legalDocs', 'Hồ sơ pháp lý')}
        subtitle={t('companyProfile.legalDocsDesc', 'Cung cấp giấy phép kinh doanh và mã số thuế để xác minh.')}
      >
        {isEditing ? (
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label={t('companyProfile.taxCode', 'Mã số thuế')}
              value={legalDocs.tax_code || ''}
              onChange={(e) => handleFieldChange('legalDocs', { ...legalDocs, tax_code: e.target.value })}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
            <BusinessLicenseUploadField
              currentUrl={legalDocs.business_license_url || ''}
              onUploaded={(url) => handleFieldChange('legalDocs', { ...legalDocs, business_license_url: url })}
              onRemove={() => handleFieldChange('legalDocs', { ...legalDocs, business_license_url: '' })}
            />
          </Stack>
        ) : (
          <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
            <InfoRow
              icon={<DescriptionIcon sx={{ fontSize: 20 }} />}
              label={t('companyProfile.taxCode', 'Mã số thuế')}
              value={legalDocsView.tax_code}
            />
            <InfoRow
              icon={<LinkIcon sx={{ fontSize: 20 }} />}
              label={t('companyProfile.businessLicense', 'Giấy phép kinh doanh')}
              value={legalDocsView.business_license_url}
              link
            />
          </Stack>
        )}
      </SectionCard>
    </Stack>
  );
}
