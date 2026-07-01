import type { RefObject } from 'react';
import { Alert, Avatar, Box, Button, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  CameraAlt as CameraIcon,
  People as PeopleIcon,
  CalendarMonth as CalendarIcon,
  Send as SendIcon,
  Verified as VerifiedIcon,
  WorkOutline as WorkIcon
} from '@mui/icons-material';
import { DataErrorState } from 'shared/ui/components/DataStates';
import { StatChip } from './ProfileComponents';
import { useTranslation } from 'shared/hooks';
import type { CompanyProfile } from '../model/types';
import type { UpdateCompanyProfileDto } from '../model/types';

interface CompanyProfileHeaderProps {
  company: CompanyProfile;
  formData: UpdateCompanyProfileDto;
  isEditing: boolean;
  uploadingTarget: 'logo' | 'cover' | 'editor' | null;
  verificationStatusLabel: string;
  verificationStatusColor: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  normalizedVerificationStatus: string;
  profileUpdateFeedback: { status: string; reason: string | null; evidence: string | null } | null;
  isProfileUpdateFeedbackDismissed: boolean;
  canSubmitForReview: boolean;
  canWithdrawSubmission: boolean;
  canEditProfile: boolean;
  isSaving: boolean;
  isSubmitting: boolean;
  isWithdrawing: boolean;
  logoInputRef: RefObject<HTMLInputElement>;
  coverInputRef: RefObject<HTMLInputElement>;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onOpenSubmitDialog: () => void;
  onOpenWithdrawDialog: () => void;
  onDismissFeedback: () => void;
  onLogoChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onCoverChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function CompanyProfileHeader({
  company,
  formData,
  isEditing,
  uploadingTarget,
  verificationStatusLabel,
  verificationStatusColor,
  normalizedVerificationStatus,
  profileUpdateFeedback,
  isProfileUpdateFeedbackDismissed,
  canSubmitForReview,
  canWithdrawSubmission,
  canEditProfile,
  isSaving,
  isSubmitting,
  isWithdrawing,
  logoInputRef,
  coverInputRef,
  onEdit,
  onSave,
  onCancel,
  onOpenSubmitDialog,
  onOpenWithdrawDialog,
  onDismissFeedback,
  onLogoChange,
  onCoverChange
}: CompanyProfileHeaderProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Paper variant="outlined" sx={{ borderRadius: 4, overflow: 'hidden', borderColor: 'divider' }}>
      {/* Banner */}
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
            src={isEditing ? formData.coverUrl : (company.coverUrl ?? undefined)}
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
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: 0.07,
            backgroundImage: `radial-gradient(circle at 25% 25%, ${alpha(theme.palette.common.white, 0.9)} 1px, transparent 1px), radial-gradient(circle at 75% 75%, ${alpha(theme.palette.common.white, 0.9)} 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}
        />
        {isEditing && (
          <Tooltip title={t('companyProfile.changeCover', 'Đổi ảnh bìa')}>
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
          {/* Avatar */}
          <Box sx={{ position: 'relative', mt: -3 }}>
            <Avatar
              src={(isEditing ? formData.logoUrl : company.logoUrl) || undefined}
              sx={(theme) => ({
                width: { xs: 108, sm: 128 },
                height: { xs: 108, sm: 128 },
                border: '4px solid',
                borderColor: 'background.paper',
                bgcolor: 'background.paper',
                fontSize: 46,
                fontWeight: 800,
                color: 'primary.main',
                boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.22)}`,
                '& .MuiAvatar-img': {
                  objectFit: 'contain',
                  p: 1
                }
              })}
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
              <Tooltip title={t('companyProfile.changeLogo', 'Đổi logo công ty')}>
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
            <Typography variant="h3" fontWeight={800} lineHeight={1.2}>
              {company.name}
            </Typography>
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
                <Button variant="outlined" color="inherit" startIcon={<CloseIcon />} onClick={onCancel}>
                  {t('common.cancel')}
                </Button>
                <Button variant="contained" startIcon={<SaveIcon />} onClick={onSave} disabled={isSaving}>
                  {isSaving ? t('common.saving') : t('companyProfile.saveChanges')}
                </Button>
              </>
            ) : (
              <>
                {canSubmitForReview && (
                  <Button variant="outlined" startIcon={<SendIcon />} onClick={onOpenSubmitDialog} disabled={isSubmitting}>
                    {isSubmitting
                      ? t('onboarding.submitting', 'Đang gửi duyệt')
                      : normalizedVerificationStatus === 'requires_resubmission'
                        ? t('onboarding.resubmit', 'Gửi lại để duyệt')
                        : t('onboarding.submit', 'Gửi duyệt')}
                  </Button>
                )}
                {canWithdrawSubmission && (
                  <Button
                    color="warning"
                    variant="outlined"
                    startIcon={<CloseIcon />}
                    onClick={onOpenWithdrawDialog}
                    disabled={isWithdrawing}
                  >
                    {isWithdrawing ? t('onboarding.withdrawing', 'Đang rút yêu cầu') : t('onboarding.withdraw', 'Rút yêu cầu duyệt')}
                  </Button>
                )}
                <Button variant="contained" startIcon={<EditIcon />} onClick={onEdit} disabled={!canEditProfile}>
                  {t('companyProfile.editProfile')}
                </Button>
              </>
            )}
          </Stack>
        </Stack>

        {/* Status Alerts */}
        {!isEditing && normalizedVerificationStatus === 'requires_resubmission' && (
          <Alert severity="warning" sx={{ mt: 2.5, borderRadius: 3 }}>
            <Stack spacing={0.75}>
              <Typography variant="body2" fontWeight={700}>
                {t('onboarding.status.resubmit', 'Vui lòng cập nhật hồ sơ và gửi lại để duyệt.')}
              </Typography>
              {company.reviewReason && (
                <Typography variant="body2">
                  {t('onboarding.reviewReason', 'Ghi chú duyệt (tùy chọn)')}: {company.reviewReason}
                </Typography>
              )}
              {company.reviewEvidenceNote && (
                <Typography variant="body2">
                  {t('onboarding.reviewEvidence', 'Ghi chú bằng chứng')}: {company.reviewEvidenceNote}
                </Typography>
              )}
            </Stack>
          </Alert>
        )}
        {!isEditing && normalizedVerificationStatus === 'pending_review' && (
          <Alert severity="info" sx={{ mt: 2.5, borderRadius: 3 }}>
            {t('onboarding.pendingWithdrawHint', 'Hồ sơ của bạn đang được duyệt. Nếu cần chỉnh sửa, hãy rút yêu cầu duyệt trước.')}
          </Alert>
        )}
        {!isEditing && profileUpdateFeedback && !isProfileUpdateFeedbackDismissed && (
          <Alert
            severity={profileUpdateFeedback.status === 'rejected' ? 'error' : 'warning'}
            onClose={onDismissFeedback}
            sx={{ mt: 2.5, borderRadius: 3 }}
          >
            <Stack spacing={0.75}>
              <Typography variant="body2" fontWeight={700}>
                {profileUpdateFeedback.status === 'rejected'
                  ? t(
                      'companyProfile.feedback.rejectedMsg',
                      'Bản cập nhật hồ sơ gần nhất đã bị từ chối. Công ty vẫn giữ trạng thái đã duyệt với dữ liệu hiện tại.'
                    )
                  : t(
                      'companyProfile.feedback.resubmitMsg',
                      'Bản cập nhật hồ sơ gần nhất cần chỉnh sửa trước khi được duyệt. Hồ sơ đã duyệt hiện tại vẫn đang hoạt động.'
                    )}
              </Typography>
              {profileUpdateFeedback.reason && (
                <Typography variant="body2">
                  {t('companyProfile.feedback.adminNote', 'Ghi chú admin')}: {profileUpdateFeedback.reason}
                </Typography>
              )}
              {profileUpdateFeedback.evidence && (
                <Typography variant="body2">
                  {t('companyProfile.feedback.evidenceNote', 'Ghi chú bằng chứng')}: {profileUpdateFeedback.evidence}
                </Typography>
              )}
            </Stack>
          </Alert>
        )}
        {!isEditing && normalizedVerificationStatus === 'rejected' && (
          <DataErrorState
            message={
              <Stack spacing={0.75}>
                <Typography variant="body2" fontWeight={700}>
                  {t('onboarding.status.rejected', 'Công ty của bạn đã bị từ chối. Vui lòng liên hệ hỗ trợ.')}
                </Typography>
                {company.reviewReason && (
                  <Typography variant="body2">
                    {t('onboarding.reviewReason', 'Ghi chú duyệt (tùy chọn)')}: {company.reviewReason}
                  </Typography>
                )}
              </Stack>
            }
            sx={{ p: 0, mt: 2.5, '& .MuiAlert-root': { borderRadius: 3 } }}
          />
        )}

        {/* Hidden file inputs */}
        <input ref={coverInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onCoverChange} />
        <input ref={logoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onLogoChange} />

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
              'Để hiển thị tốt nhất, dùng ảnh bìa tối thiểu 1200x400 và logo tối thiểu 256x256. WebP hoặc PNG thường giữ chữ và viền sắc nét hơn.'
            )}
          </Alert>
        )}
      </Box>
    </Paper>
  );
}
