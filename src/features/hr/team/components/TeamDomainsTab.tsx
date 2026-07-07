import { Add, DeleteOutline, Refresh, ShieldOutlined } from '@mui/icons-material';
import { Button, Chip, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import SectionCard from 'shared/ui/components/SectionCard';
import type { InviteDomainPolicy } from '../model/types';
import { useTranslation } from 'react-i18next';

interface TeamDomainsTabProps {
  domainPolicy: InviteDomainPolicy | undefined;
  isPolicyLoading: boolean;
  isPolicyError: boolean;
  policyError: unknown;
  onRefetchPolicy: () => void;
  newDomain: string;
  onNewDomainChange: (v: string) => void;
  onAddDomain: () => void;
  isAddingDomain: boolean;
  onRemoveDomain: (id: string) => void;
  isRemovingDomain: boolean;
}

export default function TeamDomainsTab({
  domainPolicy,
  isPolicyLoading,
  isPolicyError,
  policyError,
  onRefetchPolicy,
  newDomain,
  onNewDomainChange,
  onAddDomain,
  isAddingDomain,
  onRemoveDomain,
  isRemovingDomain
}: TeamDomainsTabProps) {
  const { t } = useTranslation();
  const getErrorMessage = (err: unknown) => {
    const axiosErr = err as import('axios').AxiosError<{ message?: string }>;
    return axiosErr?.response?.data?.message ?? axiosErr?.message ?? 'Không thể tải chính sách lời mời.';
  };

  return (
    <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
      <SectionCard title={t('team.invitePolicy')}>
        <Stack spacing={2}>
          {isPolicyLoading ? (
            <DataLoadingState message={t('team.loadingPolicy')} sx={{ py: 3 }} />
          ) : isPolicyError ? (
            <DataErrorState
              message={getErrorMessage(policyError)}
              action={
                <Button size="small" color="inherit" onClick={onRefetchPolicy}>
                  Thử lại
                </Button>
              }
              sx={{ p: 0 }}
            />
          ) : (
            <>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ xs: 'flex-start', md: 'center' }}>
                <ShieldOutlined color="primary" fontSize="small" />
                <Typography variant="body2" color="text.secondary">
                  {t('team.domainPolicyDesc', 'Chỉ cho phép mời bằng tên miền chính hoặc tên miền whitelist. Tài khoản hiện có phải dùng mật khẩu hiện tại khi chấp nhận lời mời.')}
                </Typography>
                <Tooltip title={t('team.reloadPolicy')}>
                  <IconButton size="small" onClick={onRefetchPolicy}>
                    <Refresh fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Chip color="primary" variant="outlined" label={`${t('team.primaryDomainLabel', 'Tên miền chính')}: ${domainPolicy?.primaryDomain ?? t('team.notConfigured', 'Chưa cấu hình')}`} />
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                {(domainPolicy?.whitelistDomains ?? []).map((item) => (
                  <Chip
                    key={item.id}
                    label={item.domain}
                    onDelete={() => onRemoveDomain(item.id)}
                    deleteIcon={<DeleteOutline />}
                    disabled={isRemovingDomain}
                    variant="outlined"
                  />
                ))}
                {(domainPolicy?.whitelistDomains ?? []).length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    {t('team.noWhitelistDomains', 'Chưa cấu hình tên miền whitelist.')}
                  </Typography>
                )}
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="flex-start">
                <TextField
                  label={t('fields.domainWhitelist')}
                  value={newDomain}
                  onChange={(e) => onNewDomainChange(e.target.value)}
                  fullWidth
                  placeholder={t('team.domainPlaceholder')}
                  helperText={t('team.domainHelper')}
                  size="small"
                />
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={onAddDomain}
                  disabled={isAddingDomain}
                  sx={{ height: 40, whiteSpace: 'nowrap' }}
                >
                  {t('team.addDomainBtn', 'Thêm tên miền')}
                </Button>
              </Stack>
            </>
          )}
        </Stack>
      </SectionCard>
    </Stack>
  );
}
