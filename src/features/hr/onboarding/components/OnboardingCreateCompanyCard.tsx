import { useTranslation } from 'react-i18next';
import { alpha } from '@mui/material/styles';
import {
  Button, Card, CircularProgress, MenuItem, Paper, Stack, TextField, Typography
} from '@mui/material';
import { ArrowForwardRounded } from '@mui/icons-material';
import type { CreateOnboardingCompanyInput } from '../index';

interface Industry { id: string; name: string; }

interface OnboardingCreateCompanyCardProps {
  industries: Industry[];
  createForm: CreateOnboardingCompanyInput;
  onFieldChange: (field: keyof CreateOnboardingCompanyInput, value: string) => void;
  onSubmit: () => void;
  createMutation: { isPending: boolean };
}

export default function OnboardingCreateCompanyCard({
  industries, createForm, onFieldChange, onSubmit, createMutation
}: OnboardingCreateCompanyCardProps) {
  const { t } = useTranslation();

  return (
    <Card elevation={2} sx={{ mt: 3, overflow: 'hidden', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Paper
        square
        elevation={0}
        sx={(theme) => ({
          background: `linear-gradient(135deg, ${theme.palette.secondary.dark} 0%, ${theme.palette.primary.main} 100%)`,
          py: 2.5, px: 3, color: 'common.white'
        })}
      >
        <Typography variant="subtitle1" fontWeight={700}>{t('onboarding.createTitle', 'Tạo công ty mới')}</Typography>
        <Typography variant="caption" sx={{ color: alpha('#fff', 0.8) }}>
          {t('onboarding.createSubtitle', 'Nếu công ty của bạn mới, hãy điền các thông tin cơ bản để bắt đầu.')}
        </Typography>
      </Paper>

      <Stack sx={{ p: 3 }} spacing={2}>
        <TextField
          label={t('onboarding.companyName', 'Tên công ty')}
          value={createForm.name}
          onChange={(e) => onFieldChange('name', e.target.value)}
          fullWidth required
        />
        <TextField
          select
          label={t('onboarding.jobIndustry', 'Ngành nghề')}
          value={createForm.jobIndustryId}
          onChange={(e) => onFieldChange('jobIndustryId', e.target.value)}
          fullWidth required
        >
          {industries.map((ind) => <MenuItem key={ind.id} value={ind.id}>{ind.name}</MenuItem>)}
        </TextField>
        <TextField
          label={t('onboarding.contactEmail', 'Email liên hệ')}
          value={createForm.contactEmail ?? ''}
          onChange={(e) => onFieldChange('contactEmail', e.target.value)}
          fullWidth
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label={t('onboarding.contactPhone', 'Số điện thoại liên hệ')} value={createForm.contactPhone ?? ''} onChange={(e) => onFieldChange('contactPhone', e.target.value)} fullWidth />
          <TextField label={t('onboarding.website', 'Website')} value={createForm.websiteUrl ?? ''} onChange={(e) => onFieldChange('websiteUrl', e.target.value)} fullWidth />
        </Stack>
        <TextField
          label={t('onboarding.address', 'Địa chỉ')}
          value={createForm.address ?? ''}
          onChange={(e) => onFieldChange('address', e.target.value)}
          fullWidth
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label={t('onboarding.taxCode', 'Mã số thuế')} value={createForm.taxCode ?? ''} onChange={(e) => onFieldChange('taxCode', e.target.value)} fullWidth helperText={t('onboarding.taxCodeHelp', 'Bắt buộc trước khi gửi duyệt.')} />
          <TextField label={t('onboarding.businessLicense', 'URL giấy phép kinh doanh')} value={createForm.businessLicenseUrl ?? ''} onChange={(e) => onFieldChange('businessLicenseUrl', e.target.value)} fullWidth helperText={t('onboarding.businessLicenseHelp', 'Bắt buộc trước khi gửi duyệt.')} />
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
