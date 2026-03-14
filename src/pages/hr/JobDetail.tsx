import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, Paper, Button, Chip, Stack, Skeleton, Divider, Avatar, Grid, IconButton, Alert, Tooltip } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  ArrowBack,
  LocationOn,
  AttachMoney,
  CalendarToday,
  PeopleAlt,
  WorkOutline,
  BusinessCenter,
  TrendingUp,
  Link as LinkIcon,
  Email as EmailIcon,
  Edit,
  ContentCopy,
  Delete,
  CheckCircle,
  HourglassEmpty,
  Block,
  DraftsOutlined,
  OpenInNew,
  Phone,
  Language
} from '@mui/icons-material';
import { useJob, useDeleteJob, useDuplicateJob } from 'services/jobService';
import type { JobDetail } from 'types';

// ==============================|| HELPERS ||============================== //

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const formatSalary = (job: JobDetail) => {
  const min = job.salary?.min ?? 0;
  const max = job.salary?.max ?? 0;
  const sym = job.salary?.currency?.symbol || '';
  if (!min && !max) return 'Thỏa thuận';
  return `${sym}${min.toLocaleString()} - ${sym}${max.toLocaleString()}`;
};

const formatLocation = (job: JobDetail) => {
  const parts: string[] = [];
  if (job.location?.address) parts.push(job.location.address);
  if (job.location?.ward?.name) parts.push(job.location.ward.name);
  if (job.location?.province?.name) parts.push(job.location.province.name);
  return parts.join(', ') || 'Không xác định';
};

const STATUS_MAP: Record<string, { label: string; icon: React.ReactNode }> = {
  active: { label: 'Đang hoạt động', icon: <CheckCircle sx={{ fontSize: 14 }} /> },
  pending: { label: 'Chờ duyệt', icon: <HourglassEmpty sx={{ fontSize: 14 }} /> },
  expired: { label: 'Hết hạn', icon: <Block sx={{ fontSize: 14 }} /> },
  draft: { label: 'Nháp', icon: <DraftsOutlined sx={{ fontSize: 14 }} /> }
};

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

// ==============================|| INFO ROW ||============================== //

const InfoRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <Stack direction="row" spacing={1.5} alignItems="flex-start">
    <Box sx={{ color: 'text.secondary', mt: 0.1, flexShrink: 0 }}>{icon}</Box>
    <Box>
      <Typography variant="caption" color="text.secondary" display="block">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={500}>
        {value}
      </Typography>
    </Box>
  </Stack>
);

// ==============================|| RICH TEXT SECTION ||============================== //

const RichTextSection = ({ title, html, icon }: { title: string; html: string; icon: React.ReactNode }) => {
  const theme = useTheme();
  if (!html) return null;
  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
        <Box sx={{ color: 'primary.main' }}>{icon}</Box>
        <Typography variant="h5" fontWeight={700}>
          {title}
        </Typography>
      </Stack>
      <Box
        sx={{
          '& ul, & ol': { pl: 2.5, m: 0 },
          '& li': { mb: 0.5 },
          '& p': { m: 0, mb: 1 },
          '& strong': { fontWeight: 700 },
          '& h1,h2,h3,h4': { mt: 1.5, mb: 0.5 },
          color: 'text.primary',
          fontSize: '0.9rem',
          lineHeight: 1.7,
          fontFamily: theme.typography.fontFamily
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </Paper>
  );
};

// ==============================|| SKELETON ||============================== //

const JobDetailSkeleton = () => (
  <Box>
    <Skeleton variant="text" width={200} height={32} sx={{ mb: 3 }} />
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Skeleton variant="circular" width={64} height={64} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="50%" height={32} />
          <Skeleton variant="text" width="30%" height={20} />
        </Box>
        <Skeleton variant="rounded" width={120} height={36} />
        <Skeleton variant="rounded" width={100} height={36} />
      </Stack>
    </Paper>
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 8 }}>
        <Stack spacing={3}>
          {[1, 2, 3].map((i) => (
            <Paper key={i} elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Skeleton variant="text" width="40%" height={28} sx={{ mb: 2 }} />
              <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 1 }} />
            </Paper>
          ))}
        </Stack>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Skeleton variant="text" width="60%" height={24} sx={{ mb: 2 }} />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} variant="text" height={40} sx={{ mb: 1 }} />
          ))}
        </Paper>
      </Grid>
    </Grid>
  </Box>
);

// ==============================|| STATS CARD ||============================== //

const StatCard = ({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      flex: 1,
      minWidth: 100,
      textAlign: 'center'
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: 2,
        bgcolor: alpha(color, 0.1),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mx: 'auto',
        mb: 1,
        color
      }}
    >
      {icon}
    </Box>
    <Typography variant="h4" fontWeight={700} color={color}>
      {value}
    </Typography>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
  </Paper>
);

// ==============================|| JOB DETAIL PAGE ||============================== //

const JobDetailPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: job, isLoading, isError } = useJob(id ?? '');
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();

  const handleBack = () => navigate('/hr/jobs');

  const handleEdit = () => navigate(`/hr/jobs/${id}/edit`);

  const handleDuplicate = () => {
    if (!id) return;
    duplicateJobMutation.mutate(id, {
      onSuccess: (newJob: { id?: string }) => {
        if (newJob?.id) navigate(`/hr/jobs/${newJob.id}`);
      }
    });
  };

  const handleDelete = () => {
    if (!id) return;
    if (window.confirm('Bạn có chắc chắn muốn xóa tin tuyển dụng này không?')) {
      deleteJobMutation.mutate(id, {
        onSuccess: () => navigate('/hr/jobs')
      });
    }
  };

  if (isLoading) return <JobDetailSkeleton />;

  if (isError || !job) {
    return (
      <Box>
        <Button startIcon={<ArrowBack />} onClick={handleBack} sx={{ mb: 3, textTransform: 'none' }}>
          Quay lại danh sách
        </Button>
        <Alert severity="error" sx={{ borderRadius: 3 }}>
          Không thể tải thông tin việc làm. Vui lòng thử lại sau.
        </Alert>
      </Box>
    );
  }

  const statusKey = job.isActive ? 'active' : 'draft';
  const statusConfig = STATUS_MAP[statusKey] ?? STATUS_MAP['draft'];
  const statusStyleMap = {
    active: { color: theme.palette.success.main, bgColor: alpha(theme.palette.success.main, 0.14) },
    pending: { color: theme.palette.warning.main, bgColor: alpha(theme.palette.warning.main, 0.14) },
    expired: { color: theme.palette.error.main, bgColor: alpha(theme.palette.error.main, 0.14) },
    draft: { color: theme.palette.text.secondary, bgColor: alpha(theme.palette.text.secondary, 0.12) }
  } as const;
  const statusStyle = statusStyleMap[statusKey as keyof typeof statusStyleMap] ?? statusStyleMap.draft;
  const daysUntilDeadline = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Box>
      {/* ── Back Navigation ──────────────────────────────────────────── */}
      <Button
        startIcon={<ArrowBack />}
        onClick={handleBack}
        sx={{ mb: 3, textTransform: 'none', color: 'text.secondary', fontWeight: 500 }}
      >
        Quay lại danh sách
      </Button>

      {/* ── Hero Header Card ─────────────────────────────────────────── */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.04)} 0%, ${alpha(theme.palette.primary.main, 0.01)} 100%)`
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
          {/* Company Logo */}
          <Avatar
            src={job.company?.logoUrl}
            alt={job.company?.name}
            variant="rounded"
            sx={{ width: 64, height: 64, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
          >
            {job.company?.name?.charAt(0) ?? 'C'}
          </Avatar>

          {/* Title & Company */}
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
              <Typography variant="h3" fontWeight={700}>
                {job.title}
              </Typography>
              <Chip
                icon={statusConfig.icon as React.ReactElement}
                label={statusConfig.label}
                size="small"
                sx={{
                  color: statusStyle.color,
                  bgcolor: statusStyle.bgColor,
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  '& .MuiChip-icon': { color: statusStyle.color }
                }}
              />
            </Stack>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
              {job.company?.name}
              {job.company?.isVerified && (
                <Chip
                  label="Đã xác thực"
                  size="small"
                  icon={<CheckCircle sx={{ fontSize: '12px !important' }} />}
                  sx={{
                    ml: 1,
                    color: 'primary.main',
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    height: 20,
                    '& .MuiChip-icon': { color: 'primary.main' }
                  }}
                />
              )}
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mt: 1 }} flexWrap="wrap">
              <Stack direction="row" spacing={0.5} alignItems="center">
                <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {job.location?.province?.name ?? 'Không xác định'}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <AttachMoney sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {formatSalary(job)}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <CalendarToday sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="body2" color={daysUntilDeadline < 7 ? 'error.main' : 'text.secondary'}>
                  Hết hạn: {formatDate(job.deadline)}
                  {daysUntilDeadline > 0 && daysUntilDeadline <= 30 && ` (còn ${daysUntilDeadline} ngày)`}
                  {daysUntilDeadline <= 0 && ' (đã hết hạn)'}
                </Typography>
              </Stack>
            </Stack>
          </Box>

          {/* Action Buttons */}
          <Stack direction="row" spacing={1} flexShrink={0} flexWrap="wrap">
            <Button
              variant="outlined"
              startIcon={<Edit />}
              onClick={handleEdit}
              sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600 }}
            >
              Chỉnh sửa
            </Button>
            <Tooltip title="Sao chép tin">
              <IconButton
                onClick={handleDuplicate}
                disabled={duplicateJobMutation.isPending}
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
              >
                <ContentCopy fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Xóa tin">
              <IconButton
                onClick={handleDelete}
                disabled={deleteJobMutation.isPending}
                color="error"
                sx={{ border: '1px solid', borderColor: 'error.main', borderRadius: 2 }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>

      {/* ── Stats Row ─────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }} flexWrap="wrap">
        <StatCard icon={<PeopleAlt />} label="Ứng viên" value={job.applyCount ?? 0} color={theme.palette.primary.main} />
        <StatCard
          icon={<TrendingUp />}
          label="Ngày còn lại"
          value={daysUntilDeadline > 0 ? daysUntilDeadline : 0}
          color={daysUntilDeadline < 7 ? theme.palette.error.main : theme.palette.success.main}
        />
        <StatCard icon={<CalendarToday />} label="Đăng ngày" value={formatDate(job.createdAt)} color={theme.palette.info.main} />
      </Stack>

      {/* ── Main Content ──────────────────────────────────────────────── */}
      <Grid container spacing={3}>
        {/* Left Column: Rich text content */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <RichTextSection title="Mô tả công việc" html={job.description} icon={<BusinessCenter sx={{ fontSize: 20 }} />} />
            <RichTextSection title="Yêu cầu ứng viên" html={job.requirements} icon={<WorkOutline sx={{ fontSize: 20 }} />} />
            <RichTextSection title="Quyền lợi" html={job.benefits} icon={<CheckCircle sx={{ fontSize: 20 }} />} />
          </Stack>
        </Grid>

        {/* Right Column: Metadata */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            {/* Job Info Card */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Thông tin việc làm
              </Typography>
              <Stack spacing={2}>
                <InfoRow
                  icon={<WorkOutline sx={{ fontSize: 18 }} />}
                  label="Loại hình"
                  value={JOB_TYPE_LABELS[job.jobType] ?? job.jobType ?? 'Không xác định'}
                />
                <Divider />
                <InfoRow icon={<LocationOn sx={{ fontSize: 18 }} />} label="Địa điểm" value={formatLocation(job)} />
                <Divider />
                <InfoRow icon={<AttachMoney sx={{ fontSize: 18 }} />} label="Mức lương" value={formatSalary(job)} />
                <Divider />
                <InfoRow icon={<CalendarToday sx={{ fontSize: 18 }} />} label="Hạn nộp hồ sơ" value={formatDate(job.deadline)} />
                {job.jobExperienceLevel && (
                  <>
                    <Divider />
                    <InfoRow icon={<TrendingUp sx={{ fontSize: 18 }} />} label="Kinh nghiệm" value={job.jobExperienceLevel.name} />
                  </>
                )}
                {job.jobIndustry && (
                  <>
                    <Divider />
                    <InfoRow icon={<BusinessCenter sx={{ fontSize: 18 }} />} label="Ngành nghề" value={job.jobIndustry.name} />
                  </>
                )}
                {job.jobFunction && (
                  <>
                    <Divider />
                    <InfoRow icon={<WorkOutline sx={{ fontSize: 18 }} />} label="Chức năng" value={job.jobFunction.name} />
                  </>
                )}
              </Stack>
            </Paper>

            {/* Skills Card */}
            {job.skills && job.skills.length > 0 && (
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  Kỹ năng yêu cầu
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {job.skills.map((skill) => (
                    <Chip
                      key={skill.id}
                      label={skill.name}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                        color: 'primary.main',
                        fontWeight: 600,
                        fontSize: '0.75rem'
                      }}
                    />
                  ))}
                </Stack>
              </Paper>
            )}

            {/* Application Method Card */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Cách ứng tuyển
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                {APPLICATION_METHOD_LABELS[job.applicationMethod] ?? job.applicationMethod}
              </Typography>
              {job.applicationUrl && (
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  startIcon={<LinkIcon />}
                  endIcon={<OpenInNew sx={{ fontSize: 14 }} />}
                  href={job.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600, justifyContent: 'flex-start' }}
                >
                  Đường link ứng tuyển
                </Button>
              )}
              {job.applicationEmail && (
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  startIcon={<EmailIcon />}
                  href={`mailto:${job.applicationEmail}`}
                  sx={{
                    textTransform: 'none',
                    borderRadius: 2,
                    fontWeight: 600,
                    justifyContent: 'flex-start',
                    mt: job.applicationUrl ? 1 : 0
                  }}
                >
                  {job.applicationEmail}
                </Button>
              )}
            </Paper>

            {/* Company Card */}
            {job.company && (
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  Về công ty
                </Typography>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                  <Avatar
                    src={job.company.logoUrl}
                    alt={job.company.name}
                    variant="rounded"
                    sx={{ width: 40, height: 40, borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}
                  >
                    {job.company.name?.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="body1" fontWeight={700}>
                      {job.company.name}
                    </Typography>
                    {job.company.jobIndustry && (
                      <Typography variant="caption" color="text.secondary">
                        {job.company.jobIndustry}
                      </Typography>
                    )}
                  </Box>
                </Stack>
                {job.company.description && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1.5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                  >
                    {job.company.description}
                  </Typography>
                )}
                <Stack spacing={1}>
                  {job.company.employeeCount && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PeopleAlt sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {job.company.employeeCount} nhân viên
                      </Typography>
                    </Stack>
                  )}
                  {job.company.websiteUrl && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Language sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography
                        variant="body2"
                        component="a"
                        href={job.company.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                      >
                        {job.company.websiteUrl}
                      </Typography>
                    </Stack>
                  )}
                  {job.company.contactEmail && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {job.company.contactEmail}
                      </Typography>
                    </Stack>
                  )}
                  {job.company.contactPhone && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Phone sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {job.company.contactPhone}
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              </Paper>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default JobDetailPage;
