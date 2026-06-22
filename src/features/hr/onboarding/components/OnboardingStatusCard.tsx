import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Button, CircularProgress, Divider, Skeleton, Stack, Typography } from '@mui/material';
import { ArrowForwardRounded } from '@mui/icons-material';
import { DataEmptyState, DataErrorState } from 'shared/ui/components/DataStates';
import { parseApiError } from 'shared/api/error';
import type { UseQueryResult } from '@tanstack/react-query';

interface ReviewLog {
  id: string;
  fromStatus: string;
  toStatus: string;
  reason?: string;
  createdAt: string;
}

interface OnboardingStatusCardProps {
  linkedCompanyName?: string;
  statusMessage: string;
  statusSeverity: 'info' | 'warning' | 'error' | 'success';
  companyStatus: string | null;
  portalStatus: string | null;
  latestAdminReviewLog: ReviewLog | null;
  reviewHistory: ReviewLog[];
  reviewHistoryQuery: UseQueryResult<ReviewLog[]>;
  canSubmitReview: boolean | undefined;
  canWithdrawSubmission: boolean | undefined;
  submitReviewMutation: { isPending: boolean };
  withdrawMutation: { isPending: boolean };
  onActionDialog: (type: 'submit' | 'withdraw') => void;
  formatStatus: (value?: string | null) => string;
}

export default function OnboardingStatusCard({
  linkedCompanyName,
  statusMessage,
  statusSeverity,
  companyStatus,
  portalStatus,
  latestAdminReviewLog,
  reviewHistory,
  reviewHistoryQuery,
  canSubmitReview,
  canWithdrawSubmission,
  submitReviewMutation,
  withdrawMutation,
  onActionDialog,
  formatStatus
}: OnboardingStatusCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <>
      <Alert severity={statusSeverity} sx={{ borderRadius: 2 }}>
        <Stack spacing={0.75}>
          {linkedCompanyName && (
            <Typography variant="body2" fontWeight={700}>
              {t('onboarding.linkedCompany', 'Công ty liên kết')}: {linkedCompanyName}
            </Typography>
          )}
          <Typography variant="body2" fontWeight={700}>
            {statusMessage}
          </Typography>
          {companyStatus !== 'pending_review' && latestAdminReviewLog?.reason && (
            <Typography variant="body2">
              {t('onboarding.reviewReason', 'Ghi chú admin gần nhất')}: {latestAdminReviewLog.reason}
            </Typography>
          )}
        </Stack>
      </Alert>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        {portalStatus === 'onboarding_only' && (
          <Button variant="outlined" onClick={() => navigate('/hr/company')}>
            {t('onboarding.openProfile', 'Mở hồ sơ công ty')}
          </Button>
        )}
        {canSubmitReview && (
          <Button
            variant="contained"
            disabled={submitReviewMutation.isPending}
            endIcon={submitReviewMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <ArrowForwardRounded />}
            onClick={() => onActionDialog('submit')}
          >
            {submitReviewMutation.isPending
              ? t('onboarding.submitting', 'Đang gửi duyệt')
              : companyStatus === 'requires_resubmission'
                ? t('onboarding.resubmit', 'Gửi lại để duyệt')
                : t('onboarding.submit', 'Gửi duyệt')}
          </Button>
        )}
        {canWithdrawSubmission && (
          <Button color="warning" variant="outlined" disabled={withdrawMutation.isPending} onClick={() => onActionDialog('withdraw')}>
            {withdrawMutation.isPending ? t('onboarding.withdrawing', 'Đang rút yêu cầu') : t('onboarding.withdraw', 'Rút yêu cầu duyệt')}
          </Button>
        )}
      </Stack>

      <Divider />

      <Stack spacing={1.25}>
        <Typography variant="subtitle2" fontWeight={700}>
          {t('onboarding.reviewHistory', 'Lịch sử duyệt')}
        </Typography>
        {reviewHistoryQuery.isLoading ? (
          <Skeleton variant="rounded" height={72} sx={{ borderRadius: 2 }} />
        ) : reviewHistoryQuery.isError ? (
          <DataErrorState
            message={
              parseApiError(reviewHistoryQuery.error, t('onboarding.reviewHistoryError', 'Không thể tải lịch sử duyệt lúc này.')).message
            }
            action={
              <Button size="small" color="inherit" onClick={() => reviewHistoryQuery.refetch()}>
                {t('common.retry', 'Thử lại')}
              </Button>
            }
            sx={{ p: 0 }}
          />
        ) : reviewHistory.length === 0 ? (
          <DataEmptyState
            title={t('onboarding.noHistoryTitle', 'Chưa có cập nhật')}
            message={t('onboarding.noHistory', 'Hiện chưa có cập nhật duyệt nào.')}
            sx={{ py: 2.5, px: 0 }}
          />
        ) : (
          <Stack spacing={1}>
            {reviewHistory.slice(0, 5).map((log) => {
              const toStatus = log.toStatus?.toLowerCase();
              const fromStatus = log.fromStatus?.toLowerCase();
              const isHrAction =
                (toStatus === 'pending_review' && ['unverified', 'requires_resubmission'].includes(fromStatus)) ||
                (toStatus === 'unverified' && fromStatus === 'pending_review');
              return (
                <Stack key={log.id} spacing={0.5} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}>
                  <Typography variant="body2" fontWeight={600}>
                    {formatStatus(log.fromStatus)} → {formatStatus(log.toStatus)}
                  </Typography>
                  {log.reason && (
                    <Typography variant="caption" color="text.secondary">
                      {isHrAction ? t('onboarding.historyYou', 'Bạn') : t('onboarding.historyAdmin', 'Quản trị viên')}: {log.reason}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.disabled">
                    {new Date(log.createdAt).toLocaleString()}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        )}
      </Stack>
    </>
  );
}
