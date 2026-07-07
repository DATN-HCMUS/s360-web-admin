import { useState } from 'react';
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import { notifyError, notifySuccess } from 'utils/notification';
import { useProvisionCompany } from '../index';
import type { AdminProvisionInput } from '../model/types';
import { PLATFORM_ROLES } from 'shared/constants/roles';
import { useTranslation } from 'react-i18next';

const defaultProvisionForm: AdminProvisionInput = {
  email: '',
  password: '',
  role: 'HR',
  fullName: '',
  companyName: '',
  jobIndustryId: '',
  reason: ''
};

export default function AdminCompanyProvisionPage() {
  const { t } = useTranslation();
  const provisionMutation = useProvisionCompany();

  const [provisionForm, setProvisionForm] = useState<AdminProvisionInput>(defaultProvisionForm);
  const [lastModeratorCredentials, setLastModeratorCredentials] = useState<{
    email: string;
    temporaryPassword: string;
  } | null>(null);

  const handleProvisionChange = (field: keyof AdminProvisionInput, value: string) => {
    setProvisionForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleProvision = async () => {
    const isModeratorProvision = provisionForm.role === PLATFORM_ROLES.MOD;

    if (!provisionForm.email || !provisionForm.reason) {
      notifyError(t('admin.provision.validationRequired', 'Vui lòng điền đầy đủ các trường bắt buộc.'));
      return;
    }

    if (
      !isModeratorProvision &&
      (!provisionForm.password || !provisionForm.fullName || !provisionForm.companyName || !provisionForm.jobIndustryId)
    ) {
      notifyError(t('admin.provision.validationHrInfo', 'Vui lòng điền đầy đủ thông tin tài khoản HR.'));
      return;
    }

    if (isModeratorProvision && provisionForm.password && provisionForm.password.length < 8) {
      notifyError(t('admin.provision.validationPasswordMin', 'Mật khẩu tạm thời phải có ít nhất 8 ký tự.'));
      return;
    }

    try {
      const provisionResult = await provisionMutation.mutateAsync({
        ...provisionForm,
        password: provisionForm.password?.trim() || undefined,
        domain: provisionForm.domain?.trim() || undefined,
        contactEmail: provisionForm.contactEmail?.trim() || undefined,
        contactPhone: provisionForm.contactPhone?.trim() || undefined,
        websiteUrl: provisionForm.websiteUrl?.trim() || undefined,
        address: provisionForm.address?.trim() || undefined,
        provinceId: provisionForm.provinceId?.trim() || undefined,
        wardId: provisionForm.wardId?.trim() || undefined,
        description: provisionForm.description?.trim() || undefined
      });

      if (provisionResult.role === PLATFORM_ROLES.MOD) {
        setLastModeratorCredentials({
          email: provisionResult.email,
          temporaryPassword: provisionResult.temporaryPassword
        });
        notifySuccess(t('admin.provision.successMod', 'Tạo tài khoản kiểm duyệt viên thành công. Mật khẩu tạm thời được hiển thị bên dưới.'));
      } else {
        setLastModeratorCredentials(null);
        notifySuccess(t('admin.provision.successCompany', 'Tạo tài khoản công ty thành công.'));
      }

      setProvisionForm(defaultProvisionForm);
    } catch {
      notifyError(isModeratorProvision ? t('admin.provision.errorMod', 'Không thể tạo tài khoản kiểm duyệt viên.') : t('admin.provision.errorCompany', 'Không thể tạo tài khoản công ty.'));
    }
  };

  const handleCopyTemporaryPassword = async () => {
    if (!lastModeratorCredentials) {
      return;
    }

    try {
      await navigator.clipboard.writeText(lastModeratorCredentials.temporaryPassword);
      notifySuccess(t('admin.provision.copySuccess', 'Mật khẩu tạm thời đã được sao chép.'));
    } catch {
      notifyError(t('admin.provision.copyError', 'Không thể sao chép mật khẩu tạm thời.'));
    }
  };

  return (
    <PageShell eyebrow={t('admin.auditLogs.eyebrow')} title={t('admin.provision.title')} subtitle={t('admin.provision.subtitle')}>
      <Stack spacing={3}>
        <SectionCard title={t('admin.provision.sectionAccount')}>
          <Stack spacing={2.5}>
            {lastModeratorCredentials && (
              <Alert
                severity="success"
                onClose={() => setLastModeratorCredentials(null)}
                action={
                  <Button color="inherit" size="small" onClick={handleCopyTemporaryPassword}>
                    {t('common.copy', 'Sao chép')}
                  </Button>
                }
              >
                <Typography variant="body2" fontWeight={700}>
                  {t('admin.provision.modInfoHeader', 'Thông tin kiểm duyệt viên')}
                </Typography>
                <Typography variant="body2">Email: {lastModeratorCredentials.email}</Typography>
                <Typography variant="body2">{t('admin.provision.fieldPassword', 'Mật khẩu tạm thời')}: {lastModeratorCredentials.temporaryPassword}</Typography>
              </Alert>
            )}
            <TextField
              select
              label={t('fields.role')}
              value={provisionForm.role ?? 'HR'}
              onChange={(e) => handleProvisionChange('role', e.target.value as 'HR' | 'MOD')}
              sx={{ maxWidth: 260 }}
            >
              <MenuItem value="HR">{t('admin.provision.roleHR', 'HR (Company Owner)')}</MenuItem>
              <MenuItem value="MOD">{t('admin.provision.roleMOD', 'Moderator')}</MenuItem>
            </TextField>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField
                label={t('admin.provision.fieldEmail', 'Email')}
                value={provisionForm.email}
                onChange={(e) => handleProvisionChange('email', e.target.value)}
                fullWidth
                required
              />
              <TextField
                label={provisionForm.role === PLATFORM_ROLES.MOD ? t('admin.provision.fieldPasswordOptional', 'Mật khẩu tạm thời (tùy chọn)') : t('admin.provision.fieldPassword', 'Mật khẩu tạm thời')}
                type="password"
                value={provisionForm.password}
                onChange={(e) => handleProvisionChange('password', e.target.value)}
                fullWidth
                required={provisionForm.role !== 'MOD'}
              />
            </Stack>
          </Stack>
        </SectionCard>

        {provisionForm.role !== 'MOD' && (
          <SectionCard title={t('companyProfile.companyInfo')} tone="accent">
            <Stack spacing={2.5}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label={t('fields.fullName')}
                  value={provisionForm.fullName}
                  onChange={(e) => handleProvisionChange('fullName', e.target.value)}
                  fullWidth
                  required
                />
                <TextField
                  label={t('fields.companyName')}
                  value={provisionForm.companyName}
                  onChange={(e) => handleProvisionChange('companyName', e.target.value)}
                  fullWidth
                  required
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label={t('fields.industryCode')}
                  value={provisionForm.jobIndustryId}
                  onChange={(e) => handleProvisionChange('jobIndustryId', e.target.value)}
                  fullWidth
                  required
                />
                <TextField
                  label={t('fields.domain')}
                  value={provisionForm.domain ?? ''}
                  onChange={(e) => handleProvisionChange('domain', e.target.value)}
                  fullWidth
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label={t('fields.contactEmail')}
                  value={provisionForm.contactEmail ?? ''}
                  onChange={(e) => handleProvisionChange('contactEmail', e.target.value)}
                  fullWidth
                />
                <TextField
                  label={t('fields.phone')}
                  value={provisionForm.contactPhone ?? ''}
                  onChange={(e) => handleProvisionChange('contactPhone', e.target.value)}
                  fullWidth
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label={t('companyProfile.website')}
                  value={provisionForm.websiteUrl ?? ''}
                  onChange={(e) => handleProvisionChange('websiteUrl', e.target.value)}
                  fullWidth
                />
                <TextField
                  label={t('fields.address')}
                  value={provisionForm.address ?? ''}
                  onChange={(e) => handleProvisionChange('address', e.target.value)}
                  fullWidth
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label={t('fields.provinceId')}
                  value={provisionForm.provinceId ?? ''}
                  onChange={(e) => handleProvisionChange('provinceId', e.target.value)}
                  fullWidth
                />
                <TextField
                  label={t('fields.wardId')}
                  value={provisionForm.wardId ?? ''}
                  onChange={(e) => handleProvisionChange('wardId', e.target.value)}
                  fullWidth
                />
              </Stack>
              <TextField
                label={t('admin.provision.fieldDescription')}
                value={provisionForm.description ?? ''}
                onChange={(e) => handleProvisionChange('description', e.target.value)}
                fullWidth
                multiline
                rows={3}
              />
            </Stack>
          </SectionCard>
        )}

        <SectionCard>
          <Stack spacing={2}>
            <TextField
              label={t('admin.provision.fieldReason')}
              value={provisionForm.reason}
              onChange={(e) => handleProvisionChange('reason', e.target.value)}
              fullWidth
              required
              multiline
              rows={2}
            />
            <Box>
              <Button variant="contained" onClick={handleProvision} disabled={provisionMutation.isPending}>
                {provisionMutation.isPending ? t('admin.provision.creating', 'Đang tạo...') : t('admin.provision.submit', 'Tạo tài khoản')}
              </Button>
            </Box>
          </Stack>
        </SectionCard>
      </Stack>
    </PageShell>
  );
}
