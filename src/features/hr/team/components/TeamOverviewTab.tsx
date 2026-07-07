import { Alert, Box, Button, Chip, Grid, LinearProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { ContentCopy, PersonAddAlt1, ShieldOutlined } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import SectionCard from 'shared/ui/components/SectionCard';
import type { CompanyInvite, CompanyInviteRole, InviteDomainPolicy } from '../model/types';
import { formatRole, roleOptions } from '../model/teamHelpers';
import { useTranslation } from 'react-i18next';

interface TeamOverviewTabProps {
  isOwner: boolean;
  isAnyLoading: boolean;
  summaryCards: Array<{ label: string; value: number }>;
  inviteEmail: string;
  inviteRole: CompanyInviteRole;
  onInviteEmailChange: (v: string) => void;
  onInviteRoleChange: (v: CompanyInviteRole) => void;
  onCreateInvite: () => void;
  isCreatingInvite: boolean;
  lastInvite: CompanyInvite | null;
  domainPolicy: InviteDomainPolicy | undefined;
  onGoToDomains: () => void;
  onCopyToken: () => void;
  onCopyAcceptLink: () => void;
}

export default function TeamOverviewTab({
  isOwner,
  isAnyLoading,
  summaryCards,
  inviteEmail,
  inviteRole,
  onInviteEmailChange,
  onInviteRoleChange,
  onCreateInvite,
  isCreatingInvite,
  lastInvite,
  domainPolicy,
  onGoToDomains,
  onCopyToken,
  onCopyAcceptLink
}: TeamOverviewTabProps) {
  const { t } = useTranslation();
  return (
    <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
      {isAnyLoading && <LinearProgress />}

      <Grid container spacing={2}>
        {summaryCards.map((card) => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Box
              sx={(theme) => ({
                p: 2,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: alpha(theme.palette.primary.main, 0.04)
              })}
            >
              <Typography variant="caption" color="text.secondary">
                {card.label}
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                {card.value}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        {isOwner ? (
          <>
            <Grid size={{ xs: 12, lg: 7 }}>
              <SectionCard title={t('team.quickInvite')}>
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                      label={t('fields.inviteEmail')}
                      value={inviteEmail}
                      onChange={(e) => onInviteEmailChange(e.target.value)}
                      fullWidth
                      helperText={t('team.quickInviteHelper')}
                    />
                    <TextField
                      select
                      label={t('fields.inviteRole')}
                      value={inviteRole}
                      onChange={(e) => onInviteRoleChange(e.target.value as CompanyInviteRole)}
                      fullWidth
                    >
                      {roleOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {t('team.role.' + option.value, option.label)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
                    <Button variant="contained" startIcon={<PersonAddAlt1 />} onClick={onCreateInvite} disabled={isCreatingInvite}>
                      {isCreatingInvite ? t('team.sendingInvite', 'Đang gửi...') : t('team.sendInviteBtn', 'Gửi lời mời')}
                    </Button>
                    {lastInvite && (
                      <Chip
                        size="small"
                        color="primary"
                        variant="outlined"
                        label={`${t('team.lastInviteLabel', 'Gần nhất')}: ${lastInvite.email} • ${t('team.role.' + lastInvite.role, formatRole(lastInvite.role))}`}
                      />
                    )}
                  </Stack>
                </Stack>
              </SectionCard>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <SectionCard title={t('team.accessPolicySummary')}>
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <ShieldOutlined color="primary" fontSize="small" />
                    <Typography variant="body2" color="text.secondary">
                      {t('team.invitePolicyDesc', 'Chỉ cho phép vào hệ thống qua lời mời. Trùng tên miền không tự động tham gia tenant.')}
                    </Typography>
                  </Stack>
                  <Chip
                    color="primary"
                    variant="outlined"
                    label={`${t('team.primaryDomainLabel', 'Tên miền chính')}: ${domainPolicy?.primaryDomain ?? t('team.notConfigured', 'Chưa cấu hình')}`}
                    sx={{ width: 'fit-content' }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {t('team.whitelistDomainsCount', 'Số tên miền whitelist')}: {(domainPolicy?.whitelistDomains ?? []).length}
                  </Typography>
                  <Button variant="text" onClick={onGoToDomains} sx={{ width: 'fit-content', px: 0 }}>
                    {t('team.openDomainPolicyBtn', 'Mở Chính sách tên miền')}
                  </Button>
                </Stack>
              </SectionCard>
            </Grid>
          </>
        ) : (
          <Grid size={{ xs: 12 }}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              {t('team.viewOnlyAlert', 'Bạn chỉ có quyền xem đội ngũ. Quản lý lời mời và chính sách tên miền chỉ dành cho chủ sở hữu.')}
            </Alert>
          </Grid>
        )}
      </Grid>

      {isOwner && lastInvite?.token && (
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          <Stack spacing={1.25}>
            <Typography variant="body2" fontWeight={700}>
              {t('team.testModeTokenTitle', 'Chế độ kiểm thử: token lời mời thủ công')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('team.testModeTokenDesc', 'Dùng token tạm này khi chưa cấu hình gửi email.')}
            </Typography>
            <TextField size="small" value={lastInvite.token} slotProps={{ input: { readOnly: true } }} fullWidth />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Button size="small" variant="outlined" startIcon={<ContentCopy />} onClick={onCopyToken}>
                {t('team.copyTokenBtn', 'Sao chép token')}
              </Button>
              <Button size="small" variant="outlined" startIcon={<ContentCopy />} onClick={onCopyAcceptLink}>
                {t('team.copyAcceptLinkBtn', 'Sao chép link chấp nhận')}
              </Button>
            </Stack>
          </Stack>
        </Alert>
      )}
    </Stack>
  );
}
