import { useState, useEffect, useMemo } from 'react';
import { Alert, Button, Skeleton, Snackbar, Stack, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import { gridSpacing } from 'shared/constants';
import { useMyCompanyQuery as useMyCompany, useJobIndustriesQuery as useJobIndustries } from 'features/hr/company';
import { useOnboardingStatus, useSubmitCompanyReview, useWithdrawCompanySubmission } from 'features/hr/onboarding';
import { parseApiError } from 'shared/api/error';
import { DataErrorState } from 'shared/ui/components/DataStates';
import { getCompanyVerificationStatusMeta, normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';
import CompanyProfileHeader from '../components/CompanyProfileHeader';
import CompanyReviewDialog from '../components/CompanyReviewDialog';
import CompanyProfileLeftSection from '../components/CompanyProfileLeftSection';
import CompanyProfileRightSection from '../components/CompanyProfileRightSection';
import { useCompanyProfileForm } from '../hooks/useCompanyProfileForm';
import { useTranslation } from 'shared/hooks';

const CompanyProfilePage = () => {
  const { t } = useTranslation();

  const { data: company, isLoading, error, refetch: refetchCompany } = useMyCompany();
  const { data: onboardingStatus } = useOnboardingStatus();
  const submitReviewMutation = useSubmitCompanyReview();
  const withdrawSubmissionMutation = useWithdrawCompanySubmission();
  const { data: industries = [] } = useJobIndustries();

  const {
    isEditing,
    setIsEditing,
    formData,
    handleFieldChange,
    snackbar,
    setSnackbar,
    uploadingTarget,
    logoInputRef,
    coverInputRef,
    uploadImageAndGetUrl,
    handleMediaUpload,
    handleSave,
    handleCancel,
    submitValidationErrors,
    updateMutation
  } = useCompanyProfileForm(company);

  const [reviewDialog, setReviewDialog] = useState<{ type: 'submit' | 'withdraw' } | null>(null);
  const [isProfileUpdateFeedbackDismissed, setIsProfileUpdateFeedbackDismissed] = useState(false);

  const statusMeta = getCompanyVerificationStatusMeta(company?.verificationStatus ?? null);
  const verificationStatusLabel = company?.verificationStatus
    ? statusMeta.label
    : t('companyProfile.verificationUnknown', 'Không xác định');
  const normalizedVerificationStatus = normalizeCompanyVerificationStatus(company?.verificationStatus ?? null);
  const verificationStatusColor = statusMeta.chipColor;
  const allowedActions = onboardingStatus?.allowedActions ?? [];

  const canSubmitForReview =
    allowedActions.includes('submit_for_review') ||
    normalizedVerificationStatus === 'unverified' ||
    normalizedVerificationStatus === 'requires_resubmission';
  const canWithdrawSubmission = allowedActions.includes('withdraw_submission') || normalizedVerificationStatus === 'pending_review';
  const canEditProfile =
    allowedActions.includes('edit_profile') ||
    (normalizedVerificationStatus !== 'pending_review' && normalizedVerificationStatus !== 'rejected');

  const profileUpdateFeedback = useMemo(() => {
    if (!company) return null;
    const tracking =
      ((company.metadata as Record<string, unknown> | null)?.onboarding_tracking as Record<string, unknown> | undefined) ?? {};
    const feedbackScope = String(tracking.last_admin_feedback_scope ?? '')
      .trim()
      .toLowerCase();
    const feedbackStatus = String(tracking.last_admin_feedback_status ?? '')
      .trim()
      .toLowerCase();
    if (
      normalizedVerificationStatus !== 'approved' ||
      feedbackScope !== 'profile_update' ||
      !['requires_resubmission', 'rejected'].includes(feedbackStatus)
    )
      return null;
    return {
      status: feedbackStatus,
      reason: company.reviewReason ?? (String(tracking.last_admin_feedback_reason ?? '').trim() || null),
      evidence: company.reviewEvidenceNote ?? (String(tracking.last_admin_feedback_evidence_note ?? '').trim() || null)
    };
  }, [company, normalizedVerificationStatus]);

  useEffect(() => {
    setIsProfileUpdateFeedbackDismissed(false);
  }, [profileUpdateFeedback?.status, profileUpdateFeedback?.reason]);

  const openSubmitDialog = () => {
    if (submitValidationErrors.length > 0) {
      setSnackbar({
        open: true,
        message: `Vui lòng hoàn tất các trường bắt buộc trước khi gửi duyệt: ${submitValidationErrors.join(' ')}`,
        severity: 'error'
      });
      return;
    }
    setReviewDialog({ type: 'submit' });
  };

  const handleSubmitForReview = async () => {
    try {
      await submitReviewMutation.mutateAsync(undefined);
      setSnackbar({ open: true, message: t('onboarding.submitSuccess', 'Hồ sơ công ty đã được gửi duyệt.'), severity: 'success' });
    } catch (err) {
      const parsed = parseApiError(err, t('companyProfile.notify.error'));
      setSnackbar({ open: true, message: parsed.message, severity: 'error' });
    }
  };

  const handleWithdrawSubmission = async () => {
    try {
      await withdrawSubmissionMutation.mutateAsync(undefined);
      setSnackbar({
        open: true,
        message: t('onboarding.withdrawSuccess', 'Đã rút yêu cầu duyệt. Bạn có thể chỉnh sửa và gửi lại.'),
        severity: 'success'
      });
    } catch (err) {
      const parsed = parseApiError(err, t('companyProfile.notify.error'));
      setSnackbar({ open: true, message: parsed.message, severity: 'error' });
    }
  };

  // ── Loading State ──
  if (isLoading) {
    return (
      <Grid container spacing={gridSpacing}>
        <Grid size={12}>
          <Skeleton variant="rounded" height={240} sx={{ borderRadius: 4 }} />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} />
        </Grid>
      </Grid>
    );
  }

  // ── Error State ──
  if (error || !company) {
    return (
      <Stack alignItems="center" sx={{ py: 8 }}>
        <DataErrorState
          message={
            <Stack spacing={0.5}>
              <Typography variant="subtitle2" fontWeight={700}>
                {t('companyProfile.notFound')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('companyProfile.notFoundDesc')}
              </Typography>
            </Stack>
          }
          action={
            <Button color="inherit" size="small" onClick={() => refetchCompany()}>
              {t('common.retry', 'Thử lại')}
            </Button>
          }
          sx={{ p: 0, width: '100%', maxWidth: 640 }}
        />
      </Stack>
    );
  }

  return (
    <Stack spacing={gridSpacing}>
      {/* ── Header ── */}
      <CompanyProfileHeader
        company={company}
        formData={formData}
        isEditing={isEditing}
        uploadingTarget={uploadingTarget}
        verificationStatusLabel={verificationStatusLabel}
        verificationStatusColor={verificationStatusColor}
        normalizedVerificationStatus={normalizedVerificationStatus}
        profileUpdateFeedback={profileUpdateFeedback}
        isProfileUpdateFeedbackDismissed={isProfileUpdateFeedbackDismissed}
        canSubmitForReview={canSubmitForReview}
        canWithdrawSubmission={canWithdrawSubmission}
        canEditProfile={canEditProfile}
        isSaving={updateMutation.isPending}
        isSubmitting={submitReviewMutation.isPending}
        isWithdrawing={withdrawSubmissionMutation.isPending}
        logoInputRef={logoInputRef}
        coverInputRef={coverInputRef}
        onEdit={() => setIsEditing(true)}
        onSave={handleSave}
        onCancel={handleCancel}
        onOpenSubmitDialog={openSubmitDialog}
        onOpenWithdrawDialog={() => setReviewDialog({ type: 'withdraw' })}
        onDismissFeedback={() => setIsProfileUpdateFeedbackDismissed(true)}
        onLogoChange={(e) => {
          void handleMediaUpload(e, 'logo');
        }}
        onCoverChange={(e) => {
          void handleMediaUpload(e, 'cover');
        }}
      />

      {/* ── Body ── */}
      <Grid container spacing={gridSpacing}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <CompanyProfileLeftSection
            company={company}
            formData={formData}
            isEditing={isEditing}
            handleFieldChange={handleFieldChange}
            uploadImageAndGetUrl={uploadImageAndGetUrl}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <CompanyProfileRightSection
            company={company}
            formData={formData}
            isEditing={isEditing}
            industries={industries}
            verificationStatusLabel={verificationStatusLabel}
            handleFieldChange={handleFieldChange}
          />
        </Grid>
      </Grid>

      {/* Review Dialog */}
      <CompanyReviewDialog
        type={reviewDialog?.type ?? null}
        normalizedVerificationStatus={normalizedVerificationStatus}
        isSubmitting={submitReviewMutation.isPending}
        isWithdrawing={withdrawSubmissionMutation.isPending}
        onClose={() => setReviewDialog(null)}
        onConfirm={() => {
          if (reviewDialog?.type === 'withdraw') void handleWithdrawSubmission();
          else void handleSubmitForReview();
          setReviewDialog(null);
        }}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 3, fontWeight: 600 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
};

export default CompanyProfilePage;
