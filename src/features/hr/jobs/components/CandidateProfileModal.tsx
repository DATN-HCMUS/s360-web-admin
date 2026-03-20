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
  IconButton,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import {
  Close as CloseIcon,
  Email as EmailIcon,
  LinkedIn as LinkedInIcon,
  Language as LanguageIcon,
  CalendarMonth as CalendarIcon,
} from '@mui/icons-material';
import type { CandidateItem, CandidateStatus } from '../model/types';

interface CandidateProfileModalProps {
  open: boolean;
  candidate: CandidateItem | null;
  onClose: () => void;
}

const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Đã ứng tuyển', color: '#2196F3', bg: '#E3F2FD' },
  waiting: { label: 'Chờ xét duyệt', color: '#FF9800', bg: '#FFF3E0' },
  passedcv: { label: 'Qua CV', color: '#9C27B0', bg: '#F3E5F5' },
  interview: { label: 'Phỏng vấn', color: '#00BCD4', bg: '#E0F7FA' },
  offer: { label: 'Offer', color: '#4CAF50', bg: '#E8F5E9' },
  rejected: { label: 'Từ chối', color: '#F44336', bg: '#FFEBEE' },
};

const formatDate = (value: string | Date | null | undefined): string => {
  if (!value) return '—';
  try {
    let normalized: string;
    if (value instanceof Date) {
      normalized = value.toISOString();
    } else {
      normalized = value
        .replace(' ', 'T')
        .replace(/([+-])(\d{2})$/, '$1$2:00');
    }
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
};

export const CandidateProfileModal = ({ open, candidate, onClose }: CandidateProfileModalProps) => {
  const theme = useTheme();

  if (!candidate) return null;

  const {
    candidate: profile,
    status,
    appliedAt,
    resumeUrl,
  } = candidate;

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
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}
        >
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
                fontSize: '1.5rem',
              }}
            >
              {!profile.avatarUrl && initials}
            </Avatar>

            <Stack spacing={1} flex={1}>
              <Box>
                <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                  {displayName}
                </Typography>
                {profile.email && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    {profile.email}
                  </Typography>
                )}
              </Box>

              <Chip
                label={cfg.label}
                size="small"
                sx={{
                  bgcolor: cfg.bg,
                  color: cfg.color,
                  fontWeight: 600,
                  width: 'fit-content',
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

          {/* Headline */}
          {profile.headline && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
                Tiêu đề
              </Typography>
              <Typography variant="body2">{profile.headline}</Typography>
            </Box>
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

            {profile.linkedinUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <LinkedInIcon sx={{ fontSize: 18, color: '#0A66C2' }} />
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

            {profile.portfolioUrl && (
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

            {resumeUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Box
                  component="a"
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 1,
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    color: 'primary.main',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  📄 Xem CV
                </Box>
              </Stack>
            )}
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};
