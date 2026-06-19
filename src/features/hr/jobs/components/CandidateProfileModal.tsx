import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  Avatar,
  Divider,
  Link,
  Chip,
  Grid,
  IconButton,
  LinearProgress
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import {
  Close as CloseIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LinkedIn as LinkedInIcon,
  Language as LanguageIcon,
  CalendarMonth as CalendarIcon,
  Psychology as PsychologyIcon,
  CheckCircleOutline,
  HighlightOff,
  HelpOutline
} from '@mui/icons-material';
import type { CandidateItem, CandidateStatus } from '../model/types';
import { AiScoreChip } from './AiScoreChip';
import { CvViewerDrawer } from './CvViewerDrawer';

interface CandidateProfileModalProps {
  open: boolean;
  candidate: CandidateItem | null;
  onClose: () => void;
  onRetryAi?: (applicationId: string) => void;
  isRetryingAi?: boolean;
}

const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Đã ứng tuyển', color: '#2196F3', bg: '#E3F2FD' },
  waiting: { label: 'Chờ xét duyệt', color: '#FF9800', bg: '#FFF3E0' },
  passedcv: { label: 'Qua CV', color: '#9C27B0', bg: '#F3E5F5' },
  interview: { label: 'Phỏng vấn', color: '#00BCD4', bg: '#E0F7FA' },
  offer: { label: 'Offer', color: '#4CAF50', bg: '#E8F5E9' },
  offer_accepted: { label: 'Đã nhận offer', color: '#2E7D32', bg: '#E8F5E9' },
  offer_declined: { label: 'Đã từ chối offer', color: '#F57C00', bg: '#FFF3E0' },
  withdrawn: { label: 'Đã rút hồ sơ', color: '#5C6BC0', bg: '#E8EAF6' },
  rejected: { label: 'Từ chối', color: '#F44336', bg: '#FFEBEE' },
  closed_by_system: { label: 'Đóng bởi hệ thống', color: '#546E7A', bg: '#ECEFF1' }
};

const formatDate = (value: string | Date | null | undefined): string => {
  if (!value) return '—';
  try {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month, day] = value.split('-');
      return `${day}/${month}/${year}`;
    }

    let normalized: string;
    if (value instanceof Date) {
      normalized = value.toISOString();
    } else {
      normalized = value.replace(' ', 'T').replace(/([+-])(\d{2})$/, '$1$2:00');
    }
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
};

export const CandidateProfileModal = ({ open, candidate, onClose, onRetryAi, isRetryingAi }: CandidateProfileModalProps) => {
  const theme = useTheme();
  const [cvDrawerOpen, setCvDrawerOpen] = useState(false);

  if (!candidate) return null;

  const { candidate: profile, status, appliedAt, resumeUrl } = candidate;

  const displayName = profile.fullName?.trim() || profile.email || 'Ứng viên';
  const cfg = STATUS_CONFIG[status as CandidateStatus] ?? STATUS_CONFIG.applied;

  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Show extended profile only for public visibility
  const showExtended = profile.visibility === 'public';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ pb: 0, pr: 6, fontWeight: 700 }}>
        Hồ sơ ứng viên
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Stack spacing={3}>
          {/* Header with avatar and basic info */}
          <Stack direction="row" spacing={2} alignItems="flex-start">
            <Avatar
              src={profile.avatarUrl ?? undefined}
              sx={{
                width: 72,
                height: 72,
                bgcolor: alpha(theme.palette.primary.main, profile.avatarUrl ? 0 : 0.2),
                color: theme.palette.primary.main,
                fontWeight: 700,
                fontSize: '1.5rem'
              }}
            >
              {!profile.avatarUrl && initials}
            </Avatar>

            <Stack spacing={1} flex={1}>
              <Box>
                <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                  {displayName}
                </Typography>
              </Box>

              <Chip
                label={cfg.label}
                size="small"
                sx={{
                  bgcolor: cfg.bg,
                  color: cfg.color,
                  fontWeight: 600,
                  width: 'fit-content'
                }}
              />

              <Stack direction="row" spacing={0.5} alignItems="center">
                <CalendarIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">
                  Ứng tuyển: {formatDate(appliedAt)}
                </Typography>
              </Stack>
            </Stack>
          </Stack>

          <Divider />

          {/* Public profile details */}
          {showExtended && profile.headline && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
                Tiêu đề
              </Typography>
              <Typography variant="body2">{profile.headline}</Typography>
            </Box>
          )}

          {showExtended && profile.summary && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
                Tóm tắt
              </Typography>
              <Typography variant="body2">{profile.summary}</Typography>
            </Box>
          )}

          {showExtended && profile.careerGoal && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
                Mục tiêu nghề nghiệp
              </Typography>
              <Typography variant="body2">{profile.careerGoal}</Typography>
            </Box>
          )}

          {showExtended && (profile.gender || profile.dateOfBirth) && (
            <Stack direction="row" spacing={3}>
              {profile.gender && (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                    Giới tính
                  </Typography>
                  <Typography variant="body2">{profile.gender}</Typography>
                </Box>
              )}
              {profile.dateOfBirth && (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                    Ngày sinh
                  </Typography>
                  <Typography variant="body2">{formatDate(profile.dateOfBirth)}</Typography>
                </Box>
              )}
            </Stack>
          )}

          {showExtended && profile.provinceId && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
                Province ID
              </Typography>
              <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                {profile.provinceId}
              </Typography>
            </Box>
          )}

          {showExtended && (profile.address || profile.city || profile.country) && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
                Địa chỉ
              </Typography>
              <Typography variant="body2">{[profile.address, profile.city, profile.country].filter(Boolean).join(', ')}</Typography>
            </Box>
          )}

          {showExtended && ((profile.skill?.length ?? 0) > 0 || (profile.interests?.length ?? 0) > 0) && (
            <Grid container spacing={2}>
              {(profile.skill?.length ?? 0) > 0 && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.75, display: 'block' }}>
                    Kỹ năng
                  </Typography>
                  <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                    {profile.skill.map((item) => (
                      <Chip key={item} label={item} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Grid>
              )}

              {(profile.interests?.length ?? 0) > 0 && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.75, display: 'block' }}>
                    Ngành nghề yêu thích
                  </Typography>
                  <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                    {profile.interests.map((item) => (
                      <Chip key={item} label={item} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Grid>
              )}
            </Grid>
          )}

          {/* Contact Links */}
          <Stack spacing={1}>
            {profile.email && (
              <Stack direction="row" spacing={1} alignItems="center">
                <EmailIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Link
                  href={`mailto:${profile.email}`}
                  component="a"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
                >
                  {profile.email}
                </Link>
              </Stack>
            )}

            {profile.phone && (
              <Stack direction="row" spacing={1} alignItems="center">
                <PhoneIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2">{profile.phone}</Typography>
              </Stack>
            )}

            {showExtended && profile.linkedinUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <LinkedInIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                <Link
                  href={profile.linkedinUrl}
                  component="a"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
                >
                  Xem LinkedIn
                </Link>
              </Stack>
            )}

            {showExtended && profile.portfolioUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <LanguageIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Link
                  href={profile.portfolioUrl}
                  component="a"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
                >
                  Portfolio
                </Link>
              </Stack>
            )}

            {showExtended && profile.personalWebsite && (
              <Stack direction="row" spacing={1} alignItems="center">
                <LanguageIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Link
                  href={profile.personalWebsite}
                  component="a"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
                >
                  Website cá nhân
                </Link>
              </Stack>
            )}

            {showExtended && profile.coverPhotoUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <LanguageIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Link
                  href={profile.coverPhotoUrl}
                  component="a"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textDecoration: 'none', fontSize: '0.875rem' }}
                >
                  Cover photo
                </Link>
              </Stack>
            )}

            {resumeUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setCvDrawerOpen(true)}
                  sx={{ fontSize: '0.875rem', textTransform: 'none' }}
                >
                  📄 Xem CV
                </Button>
              </Stack>
            )}
            <CvViewerDrawer
              open={cvDrawerOpen}
              applicationId={candidate.applicationId}
              candidateName={displayName}
              onClose={() => setCvDrawerOpen(false)}
            />
          </Stack>

          {!showExtended && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: alpha(theme.palette.warning.main, 0.08),
                border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Hồ sơ này chưa để public nên chỉ hiển thị thông tin cơ bản.
              </Typography>
            </Box>
          )}

          {/* AI Analysis section — visible when score exists */}
          {candidate.aiStatus && (
            <>
              <Divider />
              <Box>
                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <PsychologyIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant="subtitle2" fontWeight={700}>
                      Phân tích AI
                    </Typography>
                  </Stack>
                  <AiScoreChip
                    score={candidate.aiMatchScore}
                    aiStatus={candidate.aiStatus}
                    assessable={candidate.aiFeedback?.assessable}
                    onRetry={candidate.aiStatus === 'FAILED' && onRetryAi ? () => onRetryAi(candidate.applicationId) : undefined}
                    retrying={isRetryingAi}
                  />
                </Stack>

                {candidate.aiStatus === 'SUCCESS' &&
                  candidate.aiFeedback &&
                  (() => {
                    const fb = candidate.aiFeedback;
                    if (fb.assessable === false) {
                      return (
                        <Box
                          sx={{
                            p: 1.25,
                            borderRadius: 1.5,
                            bgcolor: alpha(theme.palette.text.disabled, 0.06),
                            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={0.75} mb={0.25}>
                            <HelpOutline sx={{ fontSize: 15, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              Chưa thể đánh giá
                            </Typography>
                          </Stack>
                          <Typography variant="body2" fontSize="0.8rem" color="text.secondary">
                            Vị trí này chưa có khung kỹ năng nên AI chưa thể chấm điểm. Đây không phải là kết quả loại ứng viên.
                          </Typography>
                        </Box>
                      );
                    }
                    const displayScore =
                      candidate.aiMatchScore != null
                        ? Math.round(candidate.aiMatchScore >= 1 ? candidate.aiMatchScore : candidate.aiMatchScore * 100)
                        : null;
                    return (
                      <Stack spacing={1.5}>
                        {displayScore != null && (
                          <Box>
                            <Stack direction="row" justifyContent="space-between" mb={0.5}>
                              <Typography variant="caption" color="text.secondary">
                                Điểm phù hợp
                              </Typography>
                              <Typography variant="caption" fontWeight={700}>
                                {displayScore}%
                              </Typography>
                            </Stack>
                            <LinearProgress
                              variant="determinate"
                              value={displayScore}
                              color={displayScore >= 75 ? 'success' : displayScore >= 50 ? 'warning' : 'error'}
                              sx={{ borderRadius: 4, height: 6 }}
                            />
                          </Box>
                        )}

                        {(fb.matched_skills?.length ?? 0) > 0 && (
                          <Box>
                            <Stack direction="row" alignItems="center" spacing={0.5} mb={0.75}>
                              <CheckCircleOutline sx={{ fontSize: 14, color: 'success.main' }} />
                              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                Kỹ năng phù hợp
                              </Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                              {fb.matched_skills!.map((s) => (
                                <Chip
                                  key={s}
                                  label={s}
                                  size="small"
                                  sx={{
                                    bgcolor: alpha(theme.palette.success.main, 0.08),
                                    color: theme.palette.success.main,
                                    fontSize: '0.68rem',
                                    height: 20
                                  }}
                                />
                              ))}
                            </Stack>
                          </Box>
                        )}

                        {(fb.missing_skills?.length ?? 0) > 0 && (
                          <Box>
                            <Stack direction="row" alignItems="center" spacing={0.5} mb={0.75}>
                              <HighlightOff sx={{ fontSize: 14, color: 'error.main' }} />
                              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                Kỹ năng còn thiếu
                              </Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                              {fb.missing_skills!.map((s) => (
                                <Chip
                                  key={s}
                                  label={s}
                                  size="small"
                                  sx={{
                                    bgcolor: alpha(theme.palette.error.main, 0.08),
                                    color: theme.palette.error.main,
                                    fontSize: '0.68rem',
                                    height: 20
                                  }}
                                />
                              ))}
                            </Stack>
                          </Box>
                        )}

                        {fb.recommendation && (
                          <Box
                            sx={{
                              p: 1.25,
                              borderRadius: 1.5,
                              bgcolor: alpha(theme.palette.primary.main, 0.05),
                              border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`
                            }}
                          >
                            <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" mb={0.25}>
                              Nhận xét
                            </Typography>
                            <Typography variant="body2" fontSize="0.8rem">
                              {fb.recommendation}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    );
                  })()}

                {candidate.aiStatus === 'PENDING' && (
                  <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
                    Đang chờ AI chấm điểm...
                  </Typography>
                )}
                {candidate.aiStatus === 'PROCESSING' && (
                  <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
                    AI đang phân tích hồ sơ...
                  </Typography>
                )}
                {candidate.aiStatus === 'FAILED' && (
                  <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
                    Chấm điểm thất bại.{' '}
                    {onRetryAi && (
                      <Box
                        component="span"
                        sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 600 }}
                        onClick={() => onRetryAi(candidate.applicationId)}
                      >
                        Retry
                      </Box>
                    )}
                  </Typography>
                )}
              </Box>
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};
