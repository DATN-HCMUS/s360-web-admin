import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Divider,
  Typography,
  Box,
  Chip,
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
  HighlightOff
} from '@mui/icons-material';
import type { CandidateItem, CandidateStatus } from '../model/types';
import { AiScoreChip } from './AiScoreChip';
import { CvViewerDrawer } from './CvViewerDrawer';
import DialogHeader from 'shared/ui/components/DialogHeader';
import type { CandidateItem } from '../model/types';
import CandidateAiSection from './CandidateAiSection';
import { CandidateProfileHeader, CandidateProfileDetails } from './CandidateProfileSections';
import { CandidateContactLinks } from './CandidateContactLinks';
import { useTranslation } from 'react-i18next';

interface CandidateProfileModalProps {
  open: boolean;
  candidate: CandidateItem | null;
  onClose: () => void;
  onRetryAi?: (applicationId: string) => void;
  isRetryingAi?: boolean;
}

export const CandidateProfileModal = ({ open, candidate, onClose, onRetryAi, isRetryingAi }: CandidateProfileModalProps) => {
  const theme = useTheme();
  const [cvDrawerOpen, setCvDrawerOpen] = useState(false);

  const { t } = useTranslation();
  if (!candidate) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogHeader title={t("jobs.candidateProfile")} onClose={onClose} />

      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={3}>
          <CandidateProfileHeader candidate={candidate} />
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
          <CandidateProfileDetails candidate={candidate} />
          {candidate.answers && candidate.answers.length > 0 && (
            <>
              <Divider />
              <Stack spacing={1.5}>
                <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                  Câu trả lời khi ứng tuyển
                </Typography>
                {candidate.answers.map((answer) => (
                  <Box key={answer.id}>
                    <Typography variant="body2" fontWeight={600}>
                      {answer.questionContent || 'Câu hỏi'}
                    </Typography>
                    {answer.questionType === 'text' ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {answer.textResponse || '—'}
                      </Typography>
                    ) : (
                      <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                        {answer.selectedOptionContents.length > 0
                          ? answer.selectedOptionContents.map((opt, idx) => (
                              <Chip key={idx} label={opt} size="small" variant="outlined" />
                            ))
                          : <Typography variant="body2" color="text.secondary">—</Typography>}
                      </Stack>
                    )}
                  </Box>
                ))}
              </Stack>
            </>
          )}
          <CandidateContactLinks candidate={candidate} />

          {candidate.aiStatus && (
            <>
              <Divider />
              <CandidateAiSection candidate={candidate} onRetryAi={onRetryAi} isRetryingAi={isRetryingAi} />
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

