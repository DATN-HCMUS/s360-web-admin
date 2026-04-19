/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Box,
  Typography,
  Avatar,
  IconButton,
  TextField,
  Button,
  Divider,
  Chip,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Skeleton,
  Alert,
  Paper,
  Snackbar,
  Tooltip,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  CameraAlt as CameraIcon,
  Business as BusinessIcon,
  Language as LanguageIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  People as PeopleIcon,
  CalendarMonth as CalendarIcon,
  Send as SendIcon,
  Facebook as FacebookIcon,
  LinkedIn as LinkedInIcon,
  Instagram as InstagramIcon,
  YouTube as YouTubeIcon,
  Verified as VerifiedIcon,
  WorkOutline as WorkIcon,
  Description as DescriptionIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import { gridSpacing } from 'shared/constants';
import {
  useMyCompanyQuery as useMyCompany,
  useUpdateCompanyProfileMutation as useUpdateCompanyProfile,
  useUploadCompanyImageMutation as useUploadCompanyImage,
  useJobIndustriesQuery as useJobIndustries,
  EMPLOYEE_COUNT_OPTIONS
} from 'features/hr/company';
import type { UpdateCompanyProfileDto } from 'features/hr/company';
import { useOnboardingStatus, useSubmitCompanyReview, useWithdrawCompanySubmission } from 'features/hr/onboarding';
import RichTextEditor from 'components/RichTextEditor';
import { parseApiError } from 'shared/api/error';
import { getCompanyVerificationStatusMeta, normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';

import { SectionCard, InfoRow, StatChip } from '../components/ProfileComponents';
import { useTranslation } from 'shared/hooks';

// ==============================|| COMPANY PROFILE PAGE ||============================== //

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const MIN_LOGO_DIMENSION = 256;
const MIN_COVER_WIDTH = 1200;
const MIN_COVER_HEIGHT = 400;

const SOCIAL_FIELDS = [
  { key: 'facebook', label: 'Facebook', color: '#1877F2', icon: FacebookIcon, placeholder: 'https://facebook.com/your-company' },
  { key: 'linkedin', label: 'LinkedIn', color: '#0A66C2', icon: LinkedInIcon, placeholder: 'https://linkedin.com/company/your-company' },
  { key: 'instagram', label: 'Instagram', color: '#E1306C', icon: InstagramIcon, placeholder: 'https://instagram.com/your-company' },
  { key: 'twitter', label: 'X / Twitter', color: '#0F1419', icon: LinkIcon, placeholder: 'https://x.com/your-company' },
  { key: 'youtube', label: 'YouTube', color: '#FF0000', icon: YouTubeIcon, placeholder: 'https://youtube.com/@your-company' }
] as const;

const normalizeHttpUrl = (value?: string | null): string | null => {
  const raw = String(value ?? '').trim();
  if (!raw) return null;

  try {
    const parsed = new URL(raw);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
};

const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const isValidPhone = (value: string): boolean => /^[0-9+()\-\s]{8,20}$/.test(value);

const isValidDomain = (value: string): boolean => /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(value);

const CompanyProfilePage = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { data: company, isLoading, error } = useMyCompany();
  const { data: onboardingStatus } = useOnboardingStatus();
  const updateMutation = useUpdateCompanyProfile();
  const submitReviewMutation = useSubmitCompanyReview();
  const withdrawSubmissionMutation = useWithdrawCompanySubmission();
  const uploadImageMutation = useUploadCompanyImage();
  const { data: industries = [] } = useJobIndustries();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const statusMeta = getCompanyVerificationStatusMeta(company?.verificationStatus ?? null);
  const verificationStatusLabel = company?.verificationStatus ? statusMeta.label : t('companyProfile.verificationUnknown', 'Unknown');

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
    ) {
      return null;
    }

    const feedbackReason = company.reviewReason ?? (String(tracking.last_admin_feedback_reason ?? '').trim() || null);
    const feedbackEvidence = company.reviewEvidenceNote ?? (String(tracking.last_admin_feedback_evidence_note ?? '').trim() || null);
    const feedbackAt = company.reviewedAt ?? (String(tracking.last_admin_feedback_at ?? '').trim() || null);

    return {
      status: feedbackStatus,
      reason: feedbackReason,
      evidence: feedbackEvidence,
      reviewedAt: feedbackAt
    };
  }, [company, normalizedVerificationStatus]);

  const [isProfileUpdateFeedbackDismissed, setIsProfileUpdateFeedbackDismissed] = useState(false);

  useEffect(() => {
    setIsProfileUpdateFeedbackDismissed(false);
  }, [profileUpdateFeedback?.status, profileUpdateFeedback?.reason, profileUpdateFeedback?.reviewedAt]);

  const [isEditing, setIsEditing] = useState(false);
  const [reviewDialog, setReviewDialog] = useState<{ type: 'submit' | 'withdraw' } | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<'logo' | 'cover' | 'editor' | null>(null);
  const [formData, setFormData] = useState<UpdateCompanyProfileDto>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const submitValidationErrors = useMemo(() => {
    if (!company) return [] as string[];

    const errors: string[] = [];
    const legalDocs = (company.legalDocs ?? {}) as Record<string, unknown>;
    const taxCode = String(legalDocs.tax_code ?? '').trim();
    const businessLicenseUrl = String(legalDocs.business_license_url ?? '').trim();

    if (!String(company.name ?? '').trim()) {
      errors.push('Company name is required.');
    }

    if (!company.jobIndustry?.id) {
      errors.push('Job industry is required.');
    }

    if (!String(company.primaryDomain ?? '').trim()) {
      errors.push('Primary domain is required.');
    }

    if (!taxCode) {
      errors.push('Tax code is required.');
    } else if (!/^\d{10}(\d{3})?$/.test(taxCode)) {
      errors.push('Tax code must contain exactly 10 or 13 digits.');
    }

    if (!businessLicenseUrl) {
      errors.push('Business license URL is required.');
    } else {
      try {
        const parsed = new URL(businessLicenseUrl);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors.push('Business license URL must start with http:// or https://.');
        }
      } catch {
        errors.push('Business license URL is invalid.');
      }
    }

    return errors;
  }, [company]);

  const openSubmitDialog = () => {
    if (submitValidationErrors.length > 0) {
      setSnackbar({
        open: true,
        message: `Please complete required fields before submit: ${submitValidationErrors.join(' ')}`,
        severity: 'error'
      });
      return;
    }

    setReviewDialog({ type: 'submit' });
  };

  const legalDocs = (formData.legalDocs ?? {}) as Record<string, string>;

  // Populate form when data loaded
  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name,
        description: company.description || '',
        logoUrl: company.logoUrl || '',
        coverUrl: company.coverUrl || '',
        contactEmail: company.contactEmail || '',
        contactPhone: company.contactPhone || '',
        websiteUrl: company.websiteUrl || '',
        address: company.address || '',
        jobIndustryId: company.jobIndustry?.id || '',
        employeeCount: company.employeeCount || '',
        workingDays: company.workingDays || '',
        primaryDomain: company.primaryDomain || '',
        legalDocs: company.legalDocs || {},
        socialLinks: company.socialLinks || {}
      });
    }
  }, [company]);

  const handleFieldChange = useCallback((field: keyof UpdateCompanyProfileDto, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const getImageDimensions = useCallback(
    (file: File): Promise<{ width: number; height: number }> =>
      new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new window.Image();

        image.onload = () => {
          resolve({ width: image.naturalWidth, height: image.naturalHeight });
          URL.revokeObjectURL(objectUrl);
        };

        image.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Unable to read image dimensions.'));
        };

        image.src = objectUrl;
      }),
    []
  );

  const validateImageFile = useCallback(
    async (file: File, target: 'logo' | 'cover' | 'editor'): Promise<string | null> => {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        return t('companyProfile.invalidImageType', 'Only JPG, JPEG, PNG, GIF, and WebP are allowed.');
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return t('companyProfile.invalidImageSize', 'Image size must be smaller than 5MB.');
      }

      const { width, height } = await getImageDimensions(file);

      if (target === 'cover' && (width < MIN_COVER_WIDTH || height < MIN_COVER_HEIGHT)) {
        return t('companyProfile.invalidCoverResolution', 'Cover image should be at least 1200x400 to avoid blur on large displays.');
      }

      if (target === 'logo' && (width < MIN_LOGO_DIMENSION || height < MIN_LOGO_DIMENSION)) {
        return t('companyProfile.invalidLogoResolution', 'Logo should be at least 256x256 for crisp rendering.');
      }

      return null;
    },
    [getImageDimensions, t]
  );

  const uploadImageAndGetUrl = useCallback(
    async (file: File, target: 'logo' | 'cover' | 'editor', subfolder: string) => {
      const validationError = await validateImageFile(file, target);
      if (validationError) {
        setSnackbar({ open: true, message: validationError, severity: 'error' });
        throw new Error(validationError);
      }

      setUploadingTarget(target);
      try {
        const result = await uploadImageMutation.mutateAsync({ file, subfolder });
        return result.url;
      } catch {
        const fallbackError = t('companyProfile.uploadFailed', 'Image upload failed. Please try again.');
        setSnackbar({ open: true, message: fallbackError, severity: 'error' });
        throw new Error(fallbackError);
      } finally {
        setUploadingTarget(null);
      }
    },
    [uploadImageMutation, validateImageFile, t]
  );

  const handleMediaUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>, target: 'logo' | 'cover') => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const subfolder = target === 'logo' ? 'company-logos' : 'company-covers';
        const uploadedUrl = await uploadImageAndGetUrl(file, target, subfolder);

        if (target === 'logo') {
          handleFieldChange('logoUrl', uploadedUrl);
        } else {
          handleFieldChange('coverUrl', uploadedUrl);
        }

        setSnackbar({
          open: true,
          message:
            target === 'logo'
              ? t('companyProfile.logoUploaded', 'Logo uploaded successfully.')
              : t('companyProfile.coverUploaded', 'Cover image uploaded successfully.'),
          severity: 'success'
        });
      } catch {
        // uploadImageAndGetUrl already handles snackbar error state.
      } finally {
        event.target.value = '';
      }
    },
    [handleFieldChange, t, uploadImageAndGetUrl]
  );

  const handleSave = async () => {
    const validationErrors: string[] = [];

    const companyName = String(formData.name ?? '').trim();
    if (!companyName) {
      validationErrors.push('Company name is required.');
    } else if (companyName.length > 255) {
      validationErrors.push('Company name must be at most 255 characters.');
    }

    const contactEmail = String(formData.contactEmail ?? '').trim();
    if (contactEmail && !isValidEmail(contactEmail)) {
      validationErrors.push('Contact email is invalid.');
    }

    const contactPhone = String(formData.contactPhone ?? '').trim();
    if (contactPhone && !isValidPhone(contactPhone)) {
      validationErrors.push('Phone number is invalid. Use 8-20 characters and only digits or +()- spaces.');
    }

    const websiteUrl = String(formData.websiteUrl ?? '').trim();
    if (websiteUrl && !normalizeHttpUrl(websiteUrl)) {
      validationErrors.push('Website URL is invalid. Please use a full URL starting with http:// or https://.');
    }

    const address = String(formData.address ?? '').trim();
    if (address.length > 500) {
      validationErrors.push('Address must be at most 500 characters.');
    }

    const primaryDomain = String(formData.primaryDomain ?? '').trim();
    if (primaryDomain && !isValidDomain(primaryDomain)) {
      validationErrors.push('Primary domain is invalid. Example: company.com');
    }

    const workingDays = String(formData.workingDays ?? '').trim();
    if (workingDays.length > 100) {
      validationErrors.push('Working days must be at most 100 characters.');
    }

    if (validationErrors.length > 0) {
      setSnackbar({
        open: true,
        message: validationErrors.join(' '),
        severity: 'error'
      });
      return;
    }

    const socialLinksInput = (formData.socialLinks ?? {}) as Record<string, string>;
    const invalidSocialField = SOCIAL_FIELDS.find((field) => {
      const value = socialLinksInput[field.key];
      return value && !normalizeHttpUrl(value);
    });

    if (invalidSocialField) {
      setSnackbar({
        open: true,
        message: `${invalidSocialField.label} URL is invalid. Please use full URL starting with http:// or https://.`,
        severity: 'error'
      });
      return;
    }

    try {
      await updateMutation.mutateAsync(formData);
      setIsEditing(false);
      setSnackbar({ open: true, message: t('companyProfile.notify.success'), severity: 'success' });
    } catch (error) {
      const parsed = parseApiError(error, t('companyProfile.notify.error'));
      setSnackbar({ open: true, message: parsed.message, severity: 'error' });
    }
  };

  const handleSubmitForReview = async () => {
    try {
      await submitReviewMutation.mutateAsync(undefined);
      setSnackbar({
        open: true,
        message: t('onboarding.submitSuccess', 'Company profile submitted for review.'),
        severity: 'success'
      });
    } catch (error) {
      const parsed = parseApiError(error, t('companyProfile.notify.error'));
      setSnackbar({ open: true, message: parsed.message, severity: 'error' });
    }
  };

  const handleWithdrawSubmission = async () => {
    try {
      await withdrawSubmissionMutation.mutateAsync(undefined);
      setSnackbar({
        open: true,
        message: t('onboarding.withdrawSuccess', 'Submission withdrawn. You can edit and submit again.'),
        severity: 'success'
      });
    } catch (error) {
      const parsed = parseApiError(error, t('companyProfile.notify.error'));
      setSnackbar({ open: true, message: parsed.message, severity: 'error' });
    }
  };

  const handleCancel = () => {
    if (company) {
      setFormData({
        name: company.name,
        description: company.description || '',
        logoUrl: company.logoUrl || '',
        coverUrl: company.coverUrl || '',
        contactEmail: company.contactEmail || '',
        contactPhone: company.contactPhone || '',
        websiteUrl: company.websiteUrl || '',
        address: company.address || '',
        jobIndustryId: company.jobIndustry?.id || '',
        employeeCount: company.employeeCount || '',
        workingDays: company.workingDays || '',
        primaryDomain: company.primaryDomain || '',
        legalDocs: company.legalDocs || {},
        socialLinks: company.socialLinks || {}
      });
    }
    setIsEditing(false);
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
        <BusinessIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          {t('companyProfile.notFound')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('companyProfile.notFoundDesc')}
        </Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={gridSpacing}>
      {/* ══════════ HEADER — Banner + Logo ══════════ */}
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 4,
          overflow: 'hidden',
          borderColor: 'divider'
        }}
      >
        {/* Banner / Cover */}
        <Box
          sx={{
            height: { xs: 160, sm: 200, md: 240 },
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.85)} 0%, ${alpha(theme.palette.secondary.main, 0.65)} 50%, ${alpha(theme.palette.primary.dark, 0.9)} 100%)`,
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '60%',
              background: `linear-gradient(to top, ${alpha(theme.palette.common.black, 0.25)}, transparent)`
            }
          }}
        >
          {(isEditing ? formData.coverUrl : company.coverUrl) && (
            <Box
              component="img"
              src={isEditing ? formData.coverUrl : company.coverUrl}
              alt={`${company.name} cover`}
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                display: 'block'
              }}
            />
          )}

          {/* Decorative pattern overlay */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: 0.07,
              backgroundImage: `radial-gradient(circle at 25% 25%, ${alpha(theme.palette.common.white, theme.palette.mode === 'dark' ? 0.5 : 0.9)} 1px, transparent 1px), radial-gradient(circle at 75% 75%, ${alpha(theme.palette.common.white, theme.palette.mode === 'dark' ? 0.5 : 0.9)} 1px, transparent 1px)`,
              backgroundSize: '40px 40px'
            }}
          />

          {/* Edit Banner Button */}
          {isEditing && (
            <Tooltip title={t('companyProfile.changeCover', 'Change cover image')}>
              <IconButton
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingTarget === 'cover'}
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  zIndex: 2,
                  bgcolor: alpha(theme.palette.common.black, 0.4),
                  backdropFilter: 'blur(8px)',
                  color: 'common.white',
                  '&:hover': { bgcolor: alpha(theme.palette.common.black, 0.6) }
                }}
              >
                <CameraIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        {/* Profile Info Bar */}
        <Box sx={{ px: { xs: 2.5, sm: 4 }, pb: 3, mt: -6, position: 'relative', zIndex: 1 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'center', sm: 'flex-end' }} gap={2.5}>
            {/* Avatar / Logo */}
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={(isEditing ? formData.logoUrl : company.logoUrl) || undefined}
                sx={{
                  width: { xs: 96, sm: 112 },
                  height: { xs: 96, sm: 112 },
                  border: '4px solid',
                  borderColor: 'background.paper',
                  bgcolor: 'action.hover',
                  fontSize: 42,
                  fontWeight: 800,
                  marginTop: 2,
                  color: 'primary.main',
                  boxShadow: 'none'
                }}
              >
                {company.name?.charAt(0).toUpperCase()}
              </Avatar>
              {company.isVerified && (
                <Tooltip title={t('companyProfile.verifiedCompany')}>
                  <VerifiedIcon
                    sx={{
                      position: 'absolute',
                      bottom: 4,
                      right: -2,
                      fontSize: 28,
                      color: 'primary.main',
                      bgcolor: 'background.paper',
                      borderRadius: '50%'
                    }}
                  />
                </Tooltip>
              )}
              {isEditing && (
                <Tooltip title={t('companyProfile.changeLogo', 'Change company logo')}>
                  <IconButton
                    onClick={() => logoInputRef.current?.click()}
                    disabled={uploadingTarget === 'logo'}
                    size="small"
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      bgcolor: 'primary.main',
                      color: 'common.white',
                      width: 32,
                      height: 32,
                      '&:hover': { bgcolor: 'primary.dark' }
                    }}
                  >
                    <CameraIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            {/* Company Name + Industry */}
            <Box sx={{ flex: 1, textAlign: { xs: 'center', sm: 'left' }, mb: { xs: 0, sm: 1 } }}>
              <Stack direction="row" alignItems="center" gap={1} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                <Typography variant="h3" fontWeight={800} lineHeight={1.2}>
                  {company.name}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
                {company.jobIndustry && (
                  <Chip
                    label={company.jobIndustry.name}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: 'primary.main',
                      borderRadius: 2,
                      height: 28
                    }}
                  />
                )}
                <Chip
                  label={verificationStatusLabel}
                  size="small"
                  color={verificationStatusColor}
                  variant="outlined"
                  sx={{ fontWeight: 600, borderRadius: 2, height: 28 }}
                />
              </Stack>
            </Box>

            {/* Action Buttons */}
            <Stack direction="row" gap={1.5} sx={{ mb: { xs: 0, sm: 1 } }}>
              {isEditing ? (
                <>
                  <Button variant="outlined" color="inherit" startIcon={<CloseIcon />} onClick={handleCancel}>
                    {t('common.cancel')}
                  </Button>
                  <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? t('common.saving') : t('companyProfile.saveChanges')}
                  </Button>
                </>
              ) : (
                <>
                  {canSubmitForReview && (
                    <Button
                      variant="outlined"
                      startIcon={<SendIcon />}
                      onClick={openSubmitDialog}
                      disabled={submitReviewMutation.isPending}
                    >
                      {submitReviewMutation.isPending
                        ? t('onboarding.submitting', 'Submitting')
                        : normalizedVerificationStatus === 'requires_resubmission'
                          ? t('onboarding.resubmit', 'Resubmit for review')
                          : t('onboarding.submit', 'Submit for review')}
                    </Button>
                  )}
                  {canWithdrawSubmission && (
                    <Button
                      color="warning"
                      variant="outlined"
                      startIcon={<CloseIcon />}
                      onClick={() => setReviewDialog({ type: 'withdraw' })}
                      disabled={withdrawSubmissionMutation.isPending}
                    >
                      {withdrawSubmissionMutation.isPending
                        ? t('onboarding.withdrawing', 'Withdrawing')
                        : t('onboarding.withdraw', 'Withdraw submission')}
                    </Button>
                  )}
                  <Button variant="contained" startIcon={<EditIcon />} onClick={() => setIsEditing(true)} disabled={!canEditProfile}>
                    {t('companyProfile.editProfile')}
                  </Button>
                </>
              )}
            </Stack>
          </Stack>

          {!isEditing && normalizedVerificationStatus === 'requires_resubmission' && (
            <Alert severity="warning" sx={{ mt: 2.5, borderRadius: 3 }}>
              <Stack spacing={0.75}>
                <Typography variant="body2" fontWeight={700}>
                  {t('onboarding.status.resubmit', 'Please update your profile and resubmit for review.')}
                </Typography>
                {company.reviewReason && (
                  <Typography variant="body2">
                    {t('onboarding.reviewReason', 'Review note (optional)')}: {company.reviewReason}
                  </Typography>
                )}
                {company.reviewEvidenceNote && (
                  <Typography variant="body2">
                    {t('onboarding.reviewEvidence', 'Evidence note')}: {company.reviewEvidenceNote}
                  </Typography>
                )}
              </Stack>
            </Alert>
          )}

          {!isEditing && normalizedVerificationStatus === 'pending_review' && (
            <Alert severity="info" sx={{ mt: 2.5, borderRadius: 3 }}>
              {t(
                'onboarding.pendingWithdrawHint',
                'Your profile is being reviewed. If you need to edit information, withdraw this submission first.'
              )}
            </Alert>
          )}

          {!isEditing && profileUpdateFeedback && !isProfileUpdateFeedbackDismissed && (
            <Alert
              severity={profileUpdateFeedback.status === 'rejected' ? 'error' : 'warning'}
              onClose={() => setIsProfileUpdateFeedbackDismissed(true)}
              sx={{ mt: 2.5, borderRadius: 3 }}
            >
              <Stack spacing={0.75}>
                <Typography variant="body2" fontWeight={700}>
                  {profileUpdateFeedback.status === 'rejected'
                    ? 'Your latest profile update was rejected. Your company remains approved with current live data.'
                    : 'Your latest profile update needs changes before it can be approved. Your current approved profile is still live.'}
                </Typography>
                {profileUpdateFeedback.reason && <Typography variant="body2">Admin note: {profileUpdateFeedback.reason}</Typography>}
                {profileUpdateFeedback.evidence && <Typography variant="body2">Evidence note: {profileUpdateFeedback.evidence}</Typography>}
              </Stack>
            </Alert>
          )}

          {!isEditing && normalizedVerificationStatus === 'rejected' && (
            <Alert severity="error" sx={{ mt: 2.5, borderRadius: 3 }}>
              <Stack spacing={0.75}>
                <Typography variant="body2" fontWeight={700}>
                  {t('onboarding.status.rejected', 'Your company was rejected. Please contact support.')}
                </Typography>
                {company.reviewReason && (
                  <Typography variant="body2">
                    {t('onboarding.reviewReason', 'Review note (optional)')}: {company.reviewReason}
                  </Typography>
                )}
              </Stack>
            </Alert>
          )}

          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(event) => {
              void handleMediaUpload(event, 'cover');
            }}
          />
          <input
            ref={logoInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(event) => {
              void handleMediaUpload(event, 'logo');
            }}
          />

          {/* Stats Row */}
          <Stack direction="row" gap={2} sx={{ mt: 3 }} flexWrap="wrap">
            <StatChip icon={<PeopleIcon fontSize="small" />} label={t('companyProfile.followers')} value={company.followerCount} />
            {company.employeeCount && (
              <StatChip
                icon={<WorkIcon fontSize="small" />}
                label={t('companyProfile.companySize')}
                value={company.employeeCount}
                color={theme.palette.secondary.main}
              />
            )}
            <StatChip
              icon={<CalendarIcon fontSize="small" />}
              label={t('companyProfile.joinDate')}
              value={new Date(company.createdAt).toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' })}
              color={theme.palette.success.main}
            />
          </Stack>

          {isEditing && (
            <Alert severity="info" sx={{ mt: 2.5, borderRadius: 3 }}>
              {t(
                'companyProfile.imageUploadHint',
                'For best quality, use a cover image of at least 1200x400 and a logo of at least 256x256. WebP or PNG usually keeps text and edges sharper.'
              )}
            </Alert>
          )}
        </Box>
      </Paper>

      {/* ══════════ BODY — Two-column layout ══════════ */}
      <Grid container spacing={gridSpacing}>
        {/* ── LEFT COLUMN ── */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={gridSpacing}>
            {/* About Section */}
            <SectionCard
              icon={<DescriptionIcon fontSize="small" />}
              title={t('companyProfile.introduction')}
              subtitle={t('companyProfile.introductionDesc')}
            >
              {isEditing ? (
                <RichTextEditor
                  content={formData.description || ''}
                  onChange={(html) => handleFieldChange('description', html)}
                  onImageUpload={async (file) => uploadImageAndGetUrl(file, 'editor', 'company-descriptions')}
                  placeholder={t('companyProfile.descriptionPlaceholder')}
                  minHeight={200}
                  maxHeight={500}
                />
              ) : company.description ? (
                <Box
                  sx={{
                    lineHeight: 1.8,
                    color: 'text.secondary',
                    '& p': { mb: 1.5 },
                    '& h2': { fontSize: '1.3rem', fontWeight: 700, mt: 2, mb: 1, color: 'text.primary' },
                    '& h3': { fontSize: '1.1rem', fontWeight: 600, mt: 1.5, mb: 0.75, color: 'text.primary' },
                    '& ul, & ol': { pl: 3, mb: 1.5 },
                    '& a': { color: 'primary.main', textDecoration: 'underline' },
                    '& img': { maxWidth: '100%', borderRadius: 2, my: 1 },
                    '& blockquote': {
                      borderLeft: '3px solid',
                      borderColor: 'primary.main',
                      pl: 2,
                      ml: 0,
                      fontStyle: 'italic',
                      color: 'text.disabled'
                    }
                  }}
                  dangerouslySetInnerHTML={{ __html: company.description }}
                />
              ) : (
                <Typography variant="body1" color="text.disabled">
                  {t('companyProfile.noDescription')}
                </Typography>
              )}
            </SectionCard>

            {/* Contact Information Section */}
            <SectionCard
              icon={<EmailIcon fontSize="small" />}
              title={t('companyProfile.contact')}
              subtitle={t('companyProfile.contactDesc')}
            >
              {isEditing ? (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.contactEmail')}
                      value={formData.contactEmail || ''}
                      onChange={(e) => handleFieldChange('contactEmail', e.target.value)}
                      type="email"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.contactPhone')}
                      value={formData.contactPhone || ''}
                      onChange={(e) => handleFieldChange('contactPhone', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.website')}
                      value={formData.websiteUrl || ''}
                      onChange={(e) => handleFieldChange('websiteUrl', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LanguageIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.address')}
                      value={formData.address || ''}
                      onChange={(e) => handleFieldChange('address', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocationIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                </Grid>
              ) : (
                <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
                  <InfoRow
                    icon={<EmailIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.contactEmail')}
                    value={company.contactEmail}
                    link
                  />
                  <InfoRow
                    icon={<PhoneIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.contactPhone')}
                    value={company.contactPhone}
                  />
                  <InfoRow
                    icon={<LanguageIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.website')}
                    value={company.websiteUrl}
                    link
                  />
                  <InfoRow
                    icon={<LocationIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.address')}
                    value={[company.address, company.ward, company.province].filter(Boolean).join(', ')}
                  />
                </Stack>
              )}
            </SectionCard>

            {/* Social Links Section */}
            <SectionCard
              icon={<LinkIcon fontSize="small" />}
              title={t('companyProfile.socialMedia')}
              subtitle={t('companyProfile.socialMediaDesc')}
            >
              {isEditing ? (
                <Grid container spacing={2}>
                  {SOCIAL_FIELDS.map((social) => {
                    const SocialIcon = social.icon;
                    return (
                      <Grid key={social.key} size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label={social.label}
                          placeholder={social.placeholder}
                          value={formData.socialLinks?.[social.key] || ''}
                          onChange={(e) =>
                            handleFieldChange('socialLinks', {
                              ...(formData.socialLinks || {}),
                              [social.key]: e.target.value
                            })
                          }
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <SocialIcon sx={{ color: social.color, fontSize: 20 }} />
                              </InputAdornment>
                            )
                          }}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                        />
                      </Grid>
                    );
                  })}
                </Grid>
              ) : (
                <Stack direction="row" gap={1.5} flexWrap="wrap">
                  {SOCIAL_FIELDS.filter((social) => !!normalizeHttpUrl(company.socialLinks?.[social.key])).length > 0 ? (
                    SOCIAL_FIELDS.filter((social) => !!normalizeHttpUrl(company.socialLinks?.[social.key])).map((social) => {
                      const SocialIcon = social.icon;
                      const href = normalizeHttpUrl(company.socialLinks?.[social.key]);
                      if (!href) return null;

                      return (
                        <Button
                          key={social.key}
                          variant="outlined"
                          startIcon={<SocialIcon />}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{
                            borderRadius: 3,
                            textTransform: 'none',
                            fontWeight: 700,
                            borderColor: alpha(social.color, 0.5),
                            color: social.color,
                            bgcolor: alpha(social.color, 0.06),
                            '&:hover': {
                              borderColor: social.color,
                              bgcolor: alpha(social.color, 0.12)
                            }
                          }}
                        >
                          {social.label}
                        </Button>
                      );
                    })
                  ) : (
                    <Typography variant="body2" color="text.disabled">
                      {t('companyProfile.noSocialMedia', 'No social links added yet')}
                    </Typography>
                  )}
                </Stack>
              )}
            </SectionCard>
          </Stack>
        </Grid>

        {/* ── RIGHT COLUMN ── */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={gridSpacing}>
            {/* Company Details Section */}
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
                    label={t('companyProfile.primaryDomain', 'Primary email domain')}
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
                  <InfoRow
                    icon={<WorkIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.industry')}
                    value={company.jobIndustry?.name}
                  />
                  <InfoRow
                    icon={<VerifiedIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.verificationStatus', 'Verification status')}
                    value={verificationStatusLabel}
                  />
                  <InfoRow
                    icon={<LinkIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.primaryDomain', 'Primary email domain')}
                    value={company.primaryDomain}
                  />
                  <InfoRow
                    icon={<PeopleIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.companySize')}
                    value={company.employeeCount ? `${company.employeeCount} ${t('companyProfile.employees')}` : null}
                  />
                  <InfoRow
                    icon={<CalendarIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.workingDays')}
                    value={company.workingDays}
                  />
                </Stack>
              )}
            </SectionCard>

            <SectionCard
              icon={<DescriptionIcon fontSize="small" />}
              title={t('companyProfile.legalDocs', 'Legal documents')}
              subtitle={t('companyProfile.legalDocsDesc', 'Provide business license and tax code for verification.')}
            >
              {isEditing ? (
                <Stack spacing={2.5}>
                  <TextField
                    fullWidth
                    label={t('companyProfile.taxCode', 'Tax code')}
                    value={legalDocs.tax_code || ''}
                    onChange={(e) =>
                      handleFieldChange('legalDocs', {
                        ...legalDocs,
                        tax_code: e.target.value
                      })
                    }
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                  <TextField
                    fullWidth
                    label={t('companyProfile.businessLicense', 'Business license URL')}
                    value={legalDocs.business_license_url || ''}
                    onChange={(e) =>
                      handleFieldChange('legalDocs', {
                        ...legalDocs,
                        business_license_url: e.target.value
                      })
                    }
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Stack>
              ) : (
                <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
                  <InfoRow
                    icon={<DescriptionIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.taxCode', 'Tax code')}
                    value={(company.legalDocs as Record<string, string> | undefined)?.tax_code}
                  />
                  <InfoRow
                    icon={<LinkIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.businessLicense', 'Business license URL')}
                    value={(company.legalDocs as Record<string, string> | undefined)?.business_license_url}
                    link
                  />
                </Stack>
              )}
            </SectionCard>
          </Stack>
        </Grid>
      </Grid>

      <Dialog open={Boolean(reviewDialog)} onClose={() => setReviewDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          {reviewDialog?.type === 'withdraw'
            ? t('onboarding.withdrawTitle', 'Withdraw current submission?')
            : normalizedVerificationStatus === 'requires_resubmission'
              ? t('onboarding.resubmitTitle', 'Resubmit company profile?')
              : t('onboarding.submitTitle', 'Submit company profile for review?')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {reviewDialog?.type === 'withdraw'
              ? t(
                  'onboarding.withdrawConfirm',
                  'Your company will return to draft state so you can edit information. You can submit again anytime.'
                )
              : t(
                  'onboarding.submitConfirm',
                  'After submitting, profile fields are locked during review. You can withdraw later if updates are needed.'
                )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog(null)}>{t('common.cancel')}</Button>
          <Button
            variant="contained"
            color={reviewDialog?.type === 'withdraw' ? 'warning' : 'primary'}
            disabled={submitReviewMutation.isPending || withdrawSubmissionMutation.isPending}
            onClick={() => {
              if (reviewDialog?.type === 'withdraw') {
                void handleWithdrawSubmission();
              } else {
                if (submitValidationErrors.length > 0) {
                  setSnackbar({
                    open: true,
                    message: `Please complete required fields before submit: ${submitValidationErrors.join(' ')}`,
                    severity: 'error'
                  });
                  return;
                }
                void handleSubmitForReview();
              }
              setReviewDialog(null);
            }}
          >
            {reviewDialog?.type === 'withdraw'
              ? t('onboarding.withdraw', 'Withdraw submission')
              : normalizedVerificationStatus === 'requires_resubmission'
                ? t('onboarding.resubmit', 'Resubmit for review')
                : t('onboarding.submit', 'Submit for review')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notifications */}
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
