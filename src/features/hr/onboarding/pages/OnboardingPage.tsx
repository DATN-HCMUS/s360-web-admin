import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Card,
  Paper,
  Typography,
  Stack,
  TextField,
  Chip,
  Button,
  Skeleton,
  Alert,
  CircularProgress,
  Divider,
  MenuItem
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { BusinessRounded, ArrowForwardRounded } from '@mui/icons-material';
import type { AxiosError } from 'axios';
import {
  useOnboardingStatus,
  useCreateCompany,
  useSubmitCompanyReview,
  useReviewHistory
} from '../index';
import { notifySuccess, notifyError } from 'utils/notification';
import { useAppSelector } from 'app/store/hooks';
import { getRoleDashboardRoute } from 'shared/access-control/rbac/routeAccess';
import { useJobIndustriesQuery } from 'features/hr/company';
import type { CreateOnboardingCompanyInput } from '../index';

export default function OnboardingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const role = useAppSelector((state) => state.adminAuth.role);

  const [createForm, setCreateForm] = useState<CreateOnboardingCompanyInput>({
    name: '',
    jobIndustryId: '',
    contactEmail: '',
    contactPhone: '',
    websiteUrl: '',
    address: '',
    taxCode: '',
    businessLicenseUrl: ''
  });
  const [reviewReason, setReviewReason] = useState('');

  const { data: industries = [] } = useJobIndustriesQuery();

  const { data: onboardingStatus, isLoading: isCheckingStatus } = useOnboardingStatus();
  const portalStatus = onboardingStatus?.portalStatus?.toLowerCase() ?? null;
  const companyStatus = onboardingStatus?.companyStatus?.toLowerCase() ?? null;
  const isApproved = onboardingStatus?.isLinked && portalStatus === 'active' && companyStatus === 'approved';

  useEffect(() => {
    if (isApproved) {
      navigate(getRoleDashboardRoute(role ?? 'HR'), { replace: true });
    }
  }, [isApproved, navigate, role]);

  const reviewHistoryQuery = useReviewHistory(Boolean(onboardingStatus?.isLinked));
  const reviewHistory = reviewHistoryQuery.data ?? [];

  const createMutation = useCreateCompany();
  const submitReviewMutation = useSubmitCompanyReview();

  const canSubmitReview =
    onboardingStatus?.isLinked &&
    portalStatus === 'onboarding_only' &&
    (companyStatus === 'unverified' || companyStatus === 'need_resubmission');

  const formatStatus = (value?: string | null) =>
    value ? value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unknown';

  const getCompanyStatusColor = (value?: string | null) => {
    if (value === 'approved') return 'success';
    if (value === 'pending_review') return 'warning';
    if (value === 'rejected') return 'error';
    if (value === 'need_resubmission') return 'warning';
    return 'default';
  };

  const getPortalStatusColor = (value?: string | null) => {
    if (value === 'active') return 'success';
    if (value === 'onboarding_only') return 'warning';
    if (value === 'suspended') return 'error';
    return 'default';
  };

  const statusMessage = (() => {
    if (portalStatus === 'pending_approval') {
      return t('onboarding.status.pendingApproval', 'Your account is waiting for company owner approval.');
    }
    if (!companyStatus) return t('onboarding.status.unknown', 'Your company status is not available yet.');
    if (companyStatus === 'unverified') return t('onboarding.status.unverified', 'Complete your company profile and submit for review.');
    if (companyStatus === 'pending_review') return t('onboarding.status.pending', 'Your company is under review.');
    if (companyStatus === 'approved') return t('onboarding.status.approved', 'Your company has been approved.');
    if (companyStatus === 'need_resubmission') return t('onboarding.status.resubmit', 'Please update your profile and resubmit for review.');
    if (companyStatus === 'rejected') return t('onboarding.status.rejected', 'Your company was rejected. Please contact support.');
    return t('onboarding.status.unknown', 'Your company status is not available yet.');
  })();

  const statusSeverity =
    portalStatus === 'pending_approval'
      ? 'warning'
      : companyStatus === 'rejected'
        ? 'error'
        : companyStatus === 'need_resubmission'
          ? 'warning'
          : companyStatus === 'pending_review'
            ? 'info'
            : companyStatus === 'approved'
              ? 'success'
              : 'info';

  const handleCreateField = (field: keyof CreateOnboardingCompanyInput, value: string) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateCompany = () => {
    if (!createForm.name.trim() || !createForm.jobIndustryId) {
      notifyError(t('onboarding.createRequired', 'Please enter company name and industry.'));
      return;
    }

    const payload: CreateOnboardingCompanyInput = {
      name: createForm.name.trim(),
      jobIndustryId: createForm.jobIndustryId,
      contactEmail: createForm.contactEmail?.trim() || undefined,
      contactPhone: createForm.contactPhone?.trim() || undefined,
      websiteUrl: createForm.websiteUrl?.trim() || undefined,
      address: createForm.address?.trim() || undefined,
      taxCode: createForm.taxCode?.trim() || undefined,
      businessLicenseUrl: createForm.businessLicenseUrl?.trim() || undefined
    };

    createMutation.mutate(payload, {
      onSuccess: () => {
        notifySuccess(t('onboarding.createSuccess', 'Company created. Complete your profile and submit for review.'));
      },
      onError: (err: unknown) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        const msg = axiosErr?.response?.data?.message ?? axiosErr?.message ?? t('onboarding.notify.error');
        notifyError(msg);
      }
    });
  };

  const handleSubmitReview = () => {
    submitReviewMutation.mutate(reviewReason.trim() || undefined, {
      onSuccess: () => {
        notifySuccess(t('onboarding.submitSuccess', 'Submitted for review. We will notify you soon.'));
        setReviewReason('');
      },
      onError: (err: unknown) => {
        const axiosErr = err as AxiosError<{ message?: string }>;
        const msg = axiosErr?.response?.data?.message ?? axiosErr?.message ?? t('onboarding.notify.error');
        notifyError(msg);
      }
    });
  };

  if (isCheckingStatus) {
    return (
      <Stack sx={{ minHeight: '100vh' }} alignItems="center" justifyContent="center">
        <CircularProgress />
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
          `radial-gradient(ellipse at 60% 0%, ${alpha(theme.palette.primary.dark, 0.12)} 0%, transparent 60%),
           radial-gradient(ellipse at 10% 100%, ${alpha(theme.palette.secondary.dark, 0.08)} 0%, transparent 55%)`,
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
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: -40,
                right: -40,
                width: 160,
                height: 160,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.06)
              }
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
            {onboardingStatus?.isLinked ? (
              <>
                <Alert severity={statusSeverity} sx={{ borderRadius: 2 }}>
                  {statusMessage}
                </Alert>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    label={`Portal: ${formatStatus(portalStatus)}`}
                    color={getPortalStatusColor(portalStatus)}
                    variant="outlined"
                  />
                  <Chip
                    label={`Company: ${formatStatus(companyStatus)}`}
                    color={getCompanyStatusColor(companyStatus)}
                    variant="outlined"
                  />
                </Stack>

                <Stack spacing={1.5}>
                  <TextField
                    fullWidth
                    label={t('onboarding.reviewReason', 'Review note (optional)')}
                    value={reviewReason}
                    onChange={(e) => setReviewReason(e.target.value)}
                    multiline
                    rows={2}
                  />

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    {portalStatus === 'onboarding_only' && (
                      <Button variant="outlined" onClick={() => navigate('/hr/company')}>
                        {t('onboarding.openProfile', 'Open company profile')}
                      </Button>
                    )}
                    <Button
                      variant="contained"
                      disabled={!canSubmitReview || submitReviewMutation.isPending}
                      endIcon={
                        submitReviewMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <ArrowForwardRounded />
                      }
                      onClick={handleSubmitReview}
                    >
                      {submitReviewMutation.isPending
                        ? t('onboarding.submitting', 'Submitting')
                        : t('onboarding.submit', 'Submit for review')}
                    </Button>
                  </Stack>
                </Stack>

                <Divider />

                <Stack spacing={1.25}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    {t('onboarding.reviewHistory', 'Review history')}
                  </Typography>
                  {reviewHistoryQuery.isLoading ? (
                    <Skeleton variant="rounded" height={72} sx={{ borderRadius: 2 }} />
                  ) : reviewHistory.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      {t('onboarding.noHistory', 'No review updates yet.')}
                    </Typography>
                  ) : (
                    <Stack spacing={1}>
                      {reviewHistory.slice(0, 5).map((log) => (
                        <Stack key={log.id} spacing={0.5} sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}>
                          <Typography variant="body2" fontWeight={600}>
                            {formatStatus(log.fromStatus)} → {formatStatus(log.toStatus)}
                          </Typography>
                          {log.reason && (
                            <Typography variant="caption" color="text.secondary">
                              {log.reason}
                            </Typography>
                          )}
                          <Typography variant="caption" color="text.disabled">
                            {new Date(log.createdAt).toLocaleString()}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </>
            ) : (
              <>
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  {t(
                    'onboarding.noLinkFlow',
                    'Register with your company email and create a company profile below. Public email domains require admin provisioning.'
                  )}
                </Alert>
              </>
            )}
          </Stack>
        </Card>

        {!onboardingStatus?.isLinked && (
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
                {t('onboarding.createTitle', 'Create a new company')}
              </Typography>
              <Typography variant="caption" sx={{ color: alpha('#fff', 0.8) }}>
                {t('onboarding.createSubtitle', 'If your company is new, provide the basics to get started.')}
              </Typography>
            </Paper>

            <Stack sx={{ p: 3 }} spacing={2}>
              <TextField
                label={t('onboarding.companyName', 'Company name')}
                value={createForm.name}
                onChange={(e) => handleCreateField('name', e.target.value)}
                fullWidth
                required
              />

              <TextField
                select
                label={t('onboarding.jobIndustry', 'Job industry')}
                value={createForm.jobIndustryId}
                onChange={(e) => handleCreateField('jobIndustryId', e.target.value)}
                fullWidth
                required
              >
                {industries.map((industry) => (
                  <MenuItem key={industry.id} value={industry.id}>
                    {industry.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label={t('onboarding.contactEmail', 'Contact email')}
                value={createForm.contactEmail ?? ''}
                onChange={(e) => handleCreateField('contactEmail', e.target.value)}
                fullWidth
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label={t('onboarding.contactPhone', 'Contact phone')}
                  value={createForm.contactPhone ?? ''}
                  onChange={(e) => handleCreateField('contactPhone', e.target.value)}
                  fullWidth
                />
                <TextField
                  label={t('onboarding.website', 'Website')}
                  value={createForm.websiteUrl ?? ''}
                  onChange={(e) => handleCreateField('websiteUrl', e.target.value)}
                  fullWidth
                />
              </Stack>

              <TextField
                label={t('onboarding.address', 'Address')}
                value={createForm.address ?? ''}
                onChange={(e) => handleCreateField('address', e.target.value)}
                fullWidth
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label={t('onboarding.taxCode', 'Tax code')}
                  value={createForm.taxCode ?? ''}
                  onChange={(e) => handleCreateField('taxCode', e.target.value)}
                  fullWidth
                  helperText={t('onboarding.taxCodeHelp', 'Required before submitting for review.')}
                />
                <TextField
                  label={t('onboarding.businessLicense', 'Business license URL')}
                  value={createForm.businessLicenseUrl ?? ''}
                  onChange={(e) => handleCreateField('businessLicenseUrl', e.target.value)}
                  fullWidth
                  helperText={t('onboarding.businessLicenseHelp', 'Required before submitting for review.')}
                />
              </Stack>

              <Button
                variant="contained"
                disabled={createMutation.isPending}
                endIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <ArrowForwardRounded />}
                onClick={handleCreateCompany}
              >
                {createMutation.isPending
                  ? t('onboarding.creating', 'Creating')
                  : t('onboarding.createAction', 'Create company')}
              </Button>
            </Stack>
          </Card>
        )}

        <Stack alignItems="center" sx={{ mt: 3 }}>
          <Typography variant="caption" color="text.disabled">
            {t('onboarding.notice')}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
}
