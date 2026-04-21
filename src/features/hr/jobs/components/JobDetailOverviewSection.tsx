import { Box, Chip, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { AttachMoney, BusinessCenter, CalendarToday, LocationOn, TrendingUp, WorkOutline } from '@mui/icons-material';
import type { HrJobDetail } from '../model/types';
import { formatDate, formatLocation, formatSalary } from '../utils/formatters';
import JobInfoRow from './JobInfoRow';
import JobPublishStatusBadge from './JobPublishStatusBadge';

const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: 'Toàn thời gian',
  part_time: 'Bán thời gian',
  internship: 'Thực tập',
  contract: 'Hợp đồng',
  freelance: 'Freelance',
  remote: 'Remote'
};

const APPLICATION_METHOD_LABELS: Record<string, string> = {
  url: 'Qua đường link',
  email: 'Qua email',
  platform: 'Qua nền tảng'
};

interface JobDetailOverviewSectionProps {
  job: HrJobDetail;
}

const cardShellSx = {
  p: 2.25,
  borderRadius: 3,
  border: '1px solid',
  borderColor: 'divider',
  height: '100%',
  bgcolor: 'background.paper',
  boxShadow: '0 10px 28px rgba(15, 23, 42, 0.04)'
};

export default function JobDetailOverviewSection({ job }: JobDetailOverviewSectionProps) {
  const theme = useTheme();

  const jobTypeLabel = JOB_TYPE_LABELS[job.jobType] ?? job.jobType ?? 'Không xác định';
  const applicationMethodLabel = APPLICATION_METHOD_LABELS[job.applicationMethod] ?? job.applicationMethod ?? 'Không xác định';
  const locationLabel = formatLocation(job);
  const salaryLabel = formatSalary(job);
  const publishModeLabel = job.publishDate && new Date(job.publishDate).getTime() > Date.now() ? 'Schedule' : 'Publish';
  const publishModeColor = publishModeLabel === 'Schedule' ? theme.palette.warning.main : theme.palette.success.main;
  const publishedLabel = formatDate(job.publishDate ?? new Date());

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 3,
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        background: `linear-gradient(180deg, ${alpha(theme.palette.primary.main, 0.025)} 0%, rgba(255,255,255,0) 100%)`
      }}
    >
      <Stack spacing={2.25}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={800}>
              Tổng quan nhanh
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Chỉ giữ các tín hiệu quan trọng nhất để HR scan trong vài giây.
            </Typography>
          </Box>
          <Chip
            label={publishModeLabel}
            size="small"
            variant="outlined"
            sx={{ color: publishModeColor, borderColor: alpha(publishModeColor, 0.45), fontWeight: 600 }}
          />
        </Stack>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip label={jobTypeLabel} size="small" variant="outlined" />
          {job.jobExperienceLevel?.name && <Chip label={job.jobExperienceLevel.name} size="small" variant="outlined" />}
          <Chip label={locationLabel} size="small" variant="outlined" />
          {job.company?.isVerified ? <Chip label="Đã xác minh" size="small" color="success" variant="outlined" /> : null}
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Paper elevation={0} sx={cardShellSx}>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 2,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: alpha(theme.palette.primary.main, 0.12),
                      color: theme.palette.primary.main
                    }}
                  >
                    <LocationOn sx={{ fontSize: 18 }} />
                  </Box>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={800}>
                      Vị trí & ngân sách
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Chỉ giữ phần cốt lõi cho quyết định tuyển.
                    </Typography>
                  </Box>
                </Stack>

                <JobInfoRow icon={<WorkOutline sx={{ fontSize: 18 }} />} label="Loại hình" value={jobTypeLabel} />
                <Divider />
                <JobInfoRow
                  icon={<TrendingUp sx={{ fontSize: 18 }} />}
                  label="Cấp bậc"
                  value={job.jobExperienceLevel?.name ?? 'Chưa xác định'}
                />
                <Divider />
                <JobInfoRow icon={<LocationOn sx={{ fontSize: 18 }} />} label="Địa điểm" value={locationLabel} />
                <Divider />
                <JobInfoRow icon={<AttachMoney sx={{ fontSize: 18 }} />} label="Mức lương" value={salaryLabel} />
              </Stack>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <Paper elevation={0} sx={cardShellSx}>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="space-between">
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 2,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: alpha(theme.palette.success.main, 0.12),
                        color: theme.palette.success.main
                      }}
                    >
                      <WorkOutline sx={{ fontSize: 18 }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={800}>
                        Publish & ứng tuyển
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Trạng thái phát hành và cách ứng tuyển.
                      </Typography>
                    </Box>
                  </Stack>
                  <JobPublishStatusBadge publishDate={job.publishDate} size="small" />
                </Stack>

                <Divider />

                <JobInfoRow icon={<BusinessCenter sx={{ fontSize: 18 }} />} label="Hình thức ứng tuyển" value={applicationMethodLabel} />
                <Divider />
                <JobInfoRow
                  icon={<BusinessCenter sx={{ fontSize: 18 }} />}
                  label="Kênh ứng tuyển"
                  value={job.applicationUrl || job.applicationEmail || 'Chưa cấu hình'}
                />
                <Divider />
                <JobInfoRow icon={<CalendarToday sx={{ fontSize: 18 }} />} label="Ngày đăng" value={publishedLabel} />
                <Divider />
                <JobInfoRow icon={<CalendarToday sx={{ fontSize: 18 }} />} label="Hạn nộp" value={formatDate(job.deadline)} />
                <Divider />
                <JobInfoRow icon={<BusinessCenter sx={{ fontSize: 18 }} />} label="Công ty" value={job.company?.name ?? 'Chưa xác định'} />
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Stack>
    </Paper>
  );
}
