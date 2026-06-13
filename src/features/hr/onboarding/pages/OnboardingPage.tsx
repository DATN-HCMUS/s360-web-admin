import { useTranslation } from 'react-i18next';
import { alpha } from '@mui/material/styles';
import {
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  Divider,
  Paper,
  Stack,
  Typography
} from '@mui/material';
import { BusinessRounded } from '@mui/icons-material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { parseApiError } from 'shared/api/error';
import { useOnboardingPage } from '../hooks/useOnboardingPage';
import OnboardingStatusCard from '../components/OnboardingStatusCard';
import OnboardingCreateCompanyCard from '../components/OnboardingCreateCompanyCard';

export default function OnboardingPage() {
  const { t } = useTranslation();
  const vm = useOnboardingPage();

  if (vm.isCheckingStatus) {
    return (
      <DataLoadingState message={t('onboarding.loadingStatus', 'Đang kiểm tra trạng thái onboarding...')} sx={{ minHeight: '100vh' }} />
    );
  }

  if (vm.isOnboardingStatusError) {
    return (
      <Stack sx={{ minHeight: '100vh', alignItems: 'center', justifyContent: 'center', p: { xs: 2, md: 4 } }}>
        <DataErrorState
          message={
            parseApiError(vm.onboardingStatusError, t('onboarding.statusLoadError', 'Không thể tải trạng thái onboarding lúc này.')).message
          }
          action={
            <Button color="inherit" size="small" onClick={() => vm.refetchOnboardingStatus()}>
              {t('common.retry', 'Thử lại')}
            </Button>
          }
          sx={{ p: 0, width: '100%', maxWidth: 560 }}
        />
      </Stack>
    );
  }

  return (
    <Stack
      sx={{
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        background: (theme) =>
          `radial-gradient(ellipse at 60% 0%, ${alpha(theme.palette.primary.dark, 0.12)} 0%, transparent 60%), radial-gradient(ellipse at 10% 100%, ${alpha(theme.palette.secondary.dark, 0.08)} 0%, transparent 55%)`,
        p: { xs: 2, md: 4 }
      }}
    >
      <Stack sx={{ maxWidth: 560, width: '100%' }}>
        <Stack direction="row" justifyContent="center" sx={{ mb: 3 }}>
          <Chip
            icon={<BusinessRounded sx={{ fontSize: '1rem !important' }} />}
            label={t('onboarding.badge')}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600, px: 1, letterSpacing: 0.5 }}
          />
        </Stack>
        <Card elevation={3} sx={{ overflow: 'hidden', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Paper
            square
            elevation={0}
            sx={(theme) => ({
              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 60%, ${theme.palette.secondary.main} 100%)`,
              py: 4,
              px: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1.5,
              position: 'relative',
              overflow: 'hidden'
            })}
          >
            <Box
              sx={(theme) => ({
                width: 64,
                height: 64,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.18),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1.5px solid ${alpha(theme.palette.common.white, 0.25)}`,
                zIndex: 1
              })}
            >
              <BusinessRounded sx={{ color: 'common.white', fontSize: 30 }} />
            </Box>
            <Stack alignItems="center" sx={{ zIndex: 1 }}>
              <Typography variant="h5" sx={{ color: 'common.white', fontWeight: 700, letterSpacing: -0.5 }}>
                {t('onboarding.title')}
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#fff', 0.72), mt: 0.5 }}>
                {t('onboarding.subtitle')}
              </Typography>
            </Stack>
          </Paper>
          <Stack sx={{ p: 3 }} spacing={2.5}>
            {vm.onboardingStatus?.isLinked ? (
              <OnboardingStatusCard
                linkedCompanyName={vm.linkedCompany?.name}
                statusMessage={vm.statusMessage}
                statusSeverity={vm.statusSeverity}
                companyStatus={vm.companyStatus}
                portalStatus={vm.portalStatus}
                latestAdminReviewLog={vm.latestAdminReviewLog}
                reviewHistory={vm.reviewHistory}
                reviewHistoryQuery={vm.reviewHistoryQuery}
                canSubmitReview={vm.canSubmitReview}
                canWithdrawSubmission={vm.canWithdrawSubmission}
                submitReviewMutation={vm.submitReviewMutation}
                withdrawMutation={vm.withdrawMutation}
                onActionDialog={(type) => vm.setActionDialog({ type })}
                formatStatus={vm.formatStatus}
              />
            ) : (
              <>{t('onboarding.noLinkFlow', 'Hãy đăng ký bằng email công ty và tạo hồ sơ bên dưới.')}</>
            )}
          </Stack>
        </Card>
        {!vm.onboardingStatus?.isLinked && (
          <OnboardingCreateCompanyCard
            industries={vm.industries}
            createForm={vm.createForm}
            onFieldChange={vm.handleCreateField}
            onSubmit={vm.handleCreateCompany}
            createMutation={vm.createMutation}
          />
        )}
        <Stack alignItems="center" sx={{ mt: 3 }}>
          <Typography variant="caption" color="text.disabled">
            {t('onboarding.notice')}
          </Typography>
        </Stack>
      </Stack>
      <Dialog open={Boolean(vm.actionDialog)} onClose={() => vm.setActionDialog(null)} maxWidth="xs" fullWidth>
        <DialogHeader
          title={
            vm.actionDialog?.type === 'withdraw'
              ? t('onboarding.withdrawTitle', 'Rút yêu cầu duyệt?')
              : vm.companyStatus === 'requires_resubmission'
                ? t('onboarding.resubmitTitle', 'Gửi lại hồ sơ?')
                : t('onboarding.submitTitle', 'Gửi hồ sơ để duyệt?')
          }
          onClose={() => vm.setActionDialog(null)}
          tone={vm.actionDialog?.type === 'withdraw' ? 'warning' : 'default'}
        />
        <DialogContent sx={{ pt: 2.5 }}>
          <DialogContentText>
            {vm.actionDialog?.type === 'withdraw'
              ? t('onboarding.withdrawConfirm', 'Công ty sẽ quay về trạng thái nháp.')
              : t('onboarding.submitConfirm', 'Sau khi gửi duyệt, các trường sẽ bị khóa.')}
          </DialogContentText>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => vm.setActionDialog(null)}>{t('common.cancel', 'Hủy')}</Button>
          <Button
            variant="contained"
            color={vm.actionDialog?.type === 'withdraw' ? 'warning' : 'primary'}
            disabled={vm.submitReviewMutation.isPending || vm.withdrawMutation.isPending}
            onClick={() => {
              if (vm.actionDialog?.type === 'withdraw') vm.handleWithdraw();
              else vm.handleSubmitReview();
              vm.setActionDialog(null);
            }}
          >
            {vm.actionDialog?.type === 'withdraw'
              ? t('onboarding.withdraw', 'Rút yêu cầu')
              : vm.companyStatus === 'requires_resubmission'
                ? t('onboarding.resubmit', 'Gửi lại')
                : t('onboarding.submit', 'Gửi duyệt')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
