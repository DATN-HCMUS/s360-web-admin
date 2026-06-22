/* eslint-disable @typescript-eslint/no-explicit-any, no-unused-vars, @typescript-eslint/no-unused-vars, react-hooks/rules-of-hooks */
import { Avatar, Box, Chip, Stack, Typography } from '@mui/material';
import { CalendarMonth as CalendarIcon } from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import type { CandidateItem, CandidateStatus } from '../model/types';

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

function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—';
  try {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month, day] = value.split('-');
      return `${day}/${month}/${year}`;
    }
    let normalized: string;
    if (value instanceof Date) normalized = value.toISOString();
    else normalized = value.replace(' ', 'T').replace(/([+-])(\d{2})$/, '$1$2:00');
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
}

const GENDER_LABELS: Record<string, string> = {
  male: 'Nam',
  female: 'Nữ',
  other: 'Khác'
};

function normalizeGender(value: string | null | undefined): string {
  if (!value) return '';
  const key = value.trim().toLowerCase();
  return GENDER_LABELS[key] ?? value;
}

// CV field name → Vietnamese label for structured display
const CV_FIELD_LABELS: Record<string, string> = {
  company: 'Công ty',
  position: 'Vị trí',
  start_date: 'Bắt đầu',
  end_date: 'Kết thúc',
  description: 'Mô tả',
  title: 'Tiêu đề',
  date: 'Ngày',
  issuer: 'Đơn vị',
  organization: 'Tổ chức',
  role: 'Vai trò',
  duration: 'Thời gian',
  name: 'Tên'
};

function cvFieldLabel(key: string): string {
  return CV_FIELD_LABELS[key] ?? key.replace(/_/g, ' ');
}

// ── Sub-components ──────────────────────────────────────────────

interface Props {
  candidate: CandidateItem;
}

export function CandidateProfileHeader({ candidate }: Props) {
  const theme = useTheme();
  const { candidate: profile, status, appliedAt } = candidate;
  const displayName = profile.fullName?.trim() || profile.email || 'Ứng viên';
  const cfg = STATUS_CONFIG[status as CandidateStatus] ?? STATUS_CONFIG.applied;
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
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
        <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
          {displayName}
        </Typography>
        <Chip label={cfg.label} size="small" sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 600, width: 'fit-content' }} />
        <Stack direction="row" spacing={0.5} alignItems="center">
          <CalendarIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="caption" color="text.secondary">
            Ứng tuyển: {formatDate(appliedAt)}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
}

interface DetailsProps {
  candidate: CandidateItem;
}

export function CandidateProfileDetails({ candidate }: DetailsProps) {
  const { candidate: profile } = candidate;
  const showExtended = profile.visibility === 'public';

  return (
    <>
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
              <Typography variant="body2">{normalizeGender(profile.gender)}</Typography>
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
      {showExtended && (profile.address || profile.city || profile.country) && (
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}>
            Địa chỉ
          </Typography>
          <Typography variant="body2">{[profile.address, profile.city, profile.country].filter(Boolean).join(', ')}</Typography>
        </Box>
      )}
      {showExtended && (profile.skill?.length ?? 0) > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.75, display: 'block' }}>
            Kỹ năng
          </Typography>
          <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
            {profile.skill.map((item) => (
              <Chip key={item} label={item} size="small" variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}
      {showExtended && (profile.interests?.length ?? 0) > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 0.75, display: 'block' }}>
            Ngành nghề yêu thích
          </Typography>
          <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
            {profile.interests.map((item) => (
              <Chip key={item} label={item} size="small" variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}
      <CandidateCvSection candidate={candidate} />
    </>
  );
}

// ── CV Section ───────────────────────────────────────────────────

export function CandidateCvSection({ candidate }: DetailsProps) {
  const { candidate: profile } = candidate;
  // Prefer frozen cvData snapshot from application (point-in-time at submission)
  // Fall back to live candidate profile CV data for backward compatibility
  const cvSource: Pick<typeof profile, 'workExperience' | 'projects' | 'awards' | 'volunteerExperience'> = candidate.cvData
    ? {
        workExperience: (candidate.cvData as any).workExperience ?? (candidate.cvData as any).work_experience ?? [],
        projects: (candidate.cvData as any).projects ?? [],
        awards: (candidate.cvData as any).awards ?? [],
        volunteerExperience: (candidate.cvData as any).volunteerExperience ?? (candidate.cvData as any).volunteer_experience ?? []
      }
    : profile;
  const { workExperience, projects, awards, volunteerExperience } = cvSource;

  const renderCvList = (items: Record<string, unknown>[] | undefined, label: string) => {
    if (!items || items.length === 0) return null;

    return (
      <Box>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          sx={{ fontWeight: 600, mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}
        >
          {label}
        </Typography>
        <Stack spacing={1.5}>
          {items.map((item, idx) => {
            const entries = Object.entries(item).filter(([, v]) => v != null && v !== '');

            // Show company + position on the first line with bold emphasis
            const companyVal = (item.company as string) ?? (item['Công ty'] as string);
            const positionVal = (item.position as string) ?? (item['Vị trí'] as string);
            const hasHeader = companyVal || positionVal;

            // Rest of fields (exclude company/position already shown in header)
            const otherEntries = entries.filter(([k]) => k !== 'company' && k !== 'position' && k !== 'Công ty' && k !== 'Vị trí');

            return (
              <Box key={idx} sx={{ pl: 1, borderLeft: 2, borderColor: 'divider', borderRadius: 0 }}>
                {hasHeader && (
                  <Typography variant="body2" fontWeight={600} sx={{ mb: otherEntries.length > 0 ? 0.5 : 0 }}>
                    {[positionVal, companyVal ? `tại ${companyVal}` : ''].filter(Boolean).join(' ')}
                  </Typography>
                )}
                {otherEntries.length > 0 && (
                  <Stack spacing={0.25}>
                    {otherEntries.map(([key, value]) => {
                      const label = cvFieldLabel(key);
                      const displayValue = typeof value === 'string' ? value : String(value);
                      // Skip empty or placeholder dates " - "
                      if (/^[\s-]*$/.test(displayValue)) return null;
                      return (
                        <Typography key={key} variant="body2" color="text.secondary">
                          {label}: {displayValue}
                        </Typography>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            );
          })}
        </Stack>
      </Box>
    );
  };

  const hasAny =
    (workExperience?.length ?? 0) > 0 || (projects?.length ?? 0) > 0 || (awards?.length ?? 0) > 0 || (volunteerExperience?.length ?? 0) > 0;

  if (!hasAny) return null;

  const theme = useTheme();

  return (
    <Stack spacing={2.5}>
      {renderCvList(workExperience, 'Kinh nghiệm làm việc')}
      {renderCvList(projects, 'Dự án')}
      {renderCvList(awards, 'Giải thưởng')}
      {renderCvList(volunteerExperience, 'Hoạt động ngoại khóa / Tình nguyện')}
    </Stack>
  );
}
