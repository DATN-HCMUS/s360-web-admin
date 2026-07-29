import { Box, Card, CardMedia, Chip, Divider, Grid, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import type { HrScholarship, HrScholarshipStatus } from '../model/types';
import DetailItem from './DetailItem';

interface ScholarshipDetailContentProps {
  scholarship: HrScholarship;
}

const LEVEL_LABELS: Record<string, string> = {
  all: 'Tất cả',
  college: 'Cao đẳng',
  undergraduate: 'Đại học',
  graduate: 'Sau đại học',
  phd: 'Tiến sĩ'
};

const getStatusColor = (_status: HrScholarshipStatus) => {
  const colors: Record<HrScholarshipStatus, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
    draft: 'default',
    pending: 'warning',
    active: 'success',
    expired: 'error',
    closed: 'info'
  };

  return colors[_status];
};

const getStatusLabel = (status: HrScholarshipStatus) => {
  const labels: Record<HrScholarshipStatus, string> = {
    draft: 'Nháp',
    pending: 'Chờ duyệt',
    active: 'Đang mở',
    expired: 'Hết hạn',
    closed: 'Đã đóng'
  };

  return labels[status];
};

const mapDisplayValue = (value: string) => {
  const normalized = value.trim();
  if (!normalized) return normalized;

  return LEVEL_LABELS[normalized] || (normalized.toLowerCase() === 'all' ? 'Tất cả' : normalized);
};

const renderTargetChips = (values: string[] | undefined) =>
  values?.map((value, idx) => <Chip key={`${value}-${idx}`} label={mapDisplayValue(value)} />) ?? null;

const ScholarshipDetailContent = ({ scholarship }: ScholarshipDetailContentProps) => {
  const { t } = useTranslation();

  return (
    <Stack spacing={3}>
      {scholarship.imageUrl && (
        <Card sx={{ mb: 2 }}>
          <CardMedia
            component="img"
            image={scholarship.imageUrl}
            alt={scholarship.title}
            sx={{
              width: '100%',
              height: 'auto',
              maxHeight: 400,
              objectFit: 'cover'
            }}
          />
        </Card>
      )}

      <Stack>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ mb: 1 }}>
              {scholarship.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {scholarship.company}
            </Typography>
          </Box>
          <Chip label={getStatusLabel(scholarship.status)} color={getStatusColor(scholarship.status)} />
        </Stack>
        <Divider />
      </Stack>

      <Stack>
        <Typography variant="h6" sx={{ mb: 1 }}>
          Mô tả
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {scholarship.description || 'Chưa có mô tả'}
        </Typography>
      </Stack>

      <Divider />

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Thông tin tài chính
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label={t('scholarships.value')} value={`${scholarship.amountCurrency} $${scholarship.amount.toLocaleString()}`} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label={t('scholarships.totalSlots')} value={scholarship.totalSlots} />
          </Grid>
        </Grid>
      </Stack>

      <Divider />

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Mốc thời gian
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label={t('scholarships.deadline')} value={new Date(scholarship.deadline).toLocaleDateString('vi-VN')} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label={t('scholarships.createdDate')} value={new Date(scholarship.createdAt).toLocaleDateString('vi-VN')} />
          </Grid>
        </Grid>
      </Stack>

      <Divider />

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Điều kiện
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailItem label={t('scholarships.minGpa')} value={scholarship.minGPA} />
          </Grid>
        </Grid>

        {scholarship.level && scholarship.level.length > 0 && (
          <Stack sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Cấp bậc áp dụng
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
              {renderTargetChips(scholarship.level)}
            </Stack>
          </Stack>
        )}

        {scholarship.targetMajors && scholarship.targetMajors.length > 0 && (
          <Stack sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Ngành mục tiêu
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
              {renderTargetChips(scholarship.targetMajors)}
            </Stack>
          </Stack>
        )}

        {scholarship.targetUniversities && scholarship.targetUniversities.length > 0 && (
          <Stack sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Trường áp dụng
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
              {renderTargetChips(scholarship.targetUniversities)}
            </Stack>
          </Stack>
        )}
      </Stack>

      {scholarship.requirements && scholarship.requirements.length > 0 && (
        <>
          <Divider />
          <Stack>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Yêu cầu chi tiết
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {scholarship.requirements.map((req, idx) => (
                <li key={idx}>
                  <Typography variant="body2">{req}</Typography>
                </li>
              ))}
            </Box>
          </Stack>
        </>
      )}

      {scholarship.benefits && scholarship.benefits.length > 0 && (
        <>
          <Divider />
          <Stack>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Quyền lợi
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {scholarship.benefits.map((benefit, idx) => (
                <li key={idx}>
                  <Typography variant="body2">{benefit}</Typography>
                </li>
              ))}
            </Box>
          </Stack>
        </>
      )}
    </Stack>
  );
};

export default ScholarshipDetailContent;
