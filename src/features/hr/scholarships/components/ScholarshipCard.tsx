import { Box, Button, Card, CardContent, CardMedia, Chip, Divider, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { AttachMoney, ContentCopy, Delete, Edit, PendingActions, School, Visibility } from '@mui/icons-material';
import type { HrScholarshipListItem, HrScholarshipStatus } from '../model/types';
import { useTranslation } from 'react-i18next';

interface ScholarshipCardProps {
  scholarship: HrScholarshipListItem;
  onViewApplications: (id: string) => void;
  onViewDetails: (id: string) => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (scholarship: HrScholarshipListItem) => void;
}

const ScholarshipCard = ({ scholarship, onViewApplications, onViewDetails, onEdit, onDuplicate, onDelete }: ScholarshipCardProps) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const getStatusColor = (status: HrScholarshipStatus) => {
    const colors: Record<HrScholarshipStatus, 'default' | 'warning' | 'success' | 'error'> = {
      draft: 'default',
      pending: 'warning',
      active: 'success',
      expired: 'error',
      closed: 'default'
    };
    return colors[status];
  };

  const getStatusLabel = (status: HrScholarshipStatus) => {
    const labels: Record<HrScholarshipStatus, string> = {
      draft: t('scholarships.status.draft', 'Nháp'),
      pending: t('scholarships.status.pending', 'Chờ duyệt'),
      active: t('scholarships.status.active', 'Đang mở'),
      expired: t('scholarships.status.expired', 'Hết hạn'),
      closed: t('scholarships.status.closed', 'Đã đóng')
    };
    return labels[status];
  };

  return (
    <Card
      sx={{
        mb: 2,
        transition: 'all 0.3s ease',
        border: `1px solid ${theme.palette.divider}`,
        '&:hover': {
          borderColor: theme.palette.primary.main
        }
      }}
    >
      {scholarship.imageUrl && (
        <CardMedia
          component="img"
          image={scholarship.imageUrl}
          alt={scholarship.title}
          sx={{
            width: '100%',
            height: 220,
            objectFit: 'cover'
          }}
        />
      )}
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ mb: 0.5, fontWeight: 600 }}>
              {scholarship.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {scholarship.company}
            </Typography>
          </Box>
        </Stack>

        {scholarship.description && (
          <Stack sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
              {scholarship.description}
            </Typography>
          </Stack>
        )}

        <Stack direction="row" gap={2} sx={{ mb: 2 }} flexWrap="wrap">
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <AttachMoney sx={{ fontSize: '1.2rem', color: 'success.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {(scholarship.amount / 1000000).toFixed(0)}M VND
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <PendingActions sx={{ fontSize: '1.2rem', color: 'info.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {t('scholarships.deadlineShort', 'Hạn')}: {new Date(scholarship.deadline).toLocaleDateString()}
            </Typography>
          </Stack>
          {scholarship.minGPA && (
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <School sx={{ fontSize: '1.2rem', color: 'primary.main' }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                GPA: {scholarship.minGPA.toFixed(1)}+
              </Typography>
            </Stack>
          )}
        </Stack>

        <Stack direction="row" gap={1} sx={{ mb: 2 }} flexWrap="wrap">
          <Chip label={getStatusLabel(scholarship.status)} color={getStatusColor(scholarship.status)} size="small" />
          <Chip label={t('scholarships.applicationsCountText', '{{count}} hồ sơ', { count: scholarship.applicationCount })} variant="outlined" size="small" />
          <Chip label={t('scholarships.awardedSlotsText', '{{awarded}}/{{total}} đã trao', { awarded: scholarship.awardedCount, total: scholarship.totalSlots })} variant="outlined" size="small" />
          {scholarship.targetMajors && scholarship.targetMajors.length > 0 && (
            <Chip label={t('scholarships.majorsCountText', '{{count}} ngành', { count: scholarship.targetMajors.length })} variant="outlined" size="small" color="primary" />
          )}
        </Stack>

        {scholarship.targetMajors && scholarship.targetMajors.length > 0 && (
          <Stack sx={{ mb: 2, p: 1.5, bgcolor: alpha(theme.palette.info.main, 0.05), borderRadius: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              {t('scholarships.targetMajorsLabel', 'Ngành đích')}
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap">
              {scholarship.targetMajors.map((major) => (
                <Chip key={major} label={major} size="small" variant="filled" color="info" />
              ))}
            </Stack>
          </Stack>
        )}

        {scholarship.requirements && scholarship.requirements.length > 0 && (
          <Stack sx={{ mb: 2, p: 1.5, bgcolor: alpha(theme.palette.warning.main, 0.05), borderRadius: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              {t('scholarships.requirementsLabel', 'Yêu cầu')}
            </Typography>
            <Stack spacing={0.5}>
              {scholarship.requirements.map((req, idx) => (
                <Typography key={idx} variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span>•</span> {req}
                </Typography>
              ))}
            </Stack>
          </Stack>
        )}

        <Divider sx={{ my: 2 }} />
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button
            variant="contained"
            size="small"
            onClick={() => onViewApplications(scholarship.id)}
            startIcon={<Visibility />}
            sx={{ flex: '1 1 auto', minWidth: 150 }}
          >
            {t('scholarships.viewApplicationsCount', 'Xem hồ sơ ({{count}})', { count: scholarship.applicationCount })}
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => onViewDetails(scholarship.id)}
            startIcon={<Visibility />}
            sx={{ flex: '1 1 auto', minWidth: 120 }}
          >
            {t('scholarships.viewDetails', 'Xem chi tiết')}
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => onEdit(scholarship.id)}
            startIcon={<Edit />}
            sx={{ flex: '1 1 auto', minWidth: 120 }}
          >
            {t('scholarships.edit', 'Chỉnh sửa')}
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => onDuplicate(scholarship.id)}
            startIcon={<ContentCopy />}
            sx={{ flex: '1 1 auto', minWidth: 120 }}
          >
            {t('scholarships.duplicate', 'Sao chép')}
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onDelete(scholarship)}
            startIcon={<Delete />}
            sx={{ flex: '1 1 auto', minWidth: 100 }}
          >
            {t('scholarships.delete', 'Xóa')}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ScholarshipCard;
