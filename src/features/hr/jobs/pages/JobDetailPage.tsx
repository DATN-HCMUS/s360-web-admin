import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Alert, Grid, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { BusinessCenter, CalendarToday, CheckCircle, PeopleAlt, TrendingUp, WorkOutline } from '@mui/icons-material';
import { useJob, useDeleteJob, useDuplicateJob } from 'features/hr/jobs';
import { JobDetailHeader, JobDetailSidebar, JobDetailSkeleton, JobRichTextSection, JobStatCard } from '../components';
import { formatDate } from '../utils/formatters';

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
        <Button onClick={handleBack} sx={{ mb: 3, textTransform: 'none' }}>
          Quay lại danh sách
        </Button>
        <Alert severity="error" sx={{ borderRadius: 3 }}>
          Không thể tải thông tin việc làm. Vui lòng thử lại sau.
        </Alert>
      </Box>
    );
  }

  const daysUntilDeadline = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Box>
      <JobDetailHeader
        job={job}
        daysUntilDeadline={daysUntilDeadline}
        onBack={handleBack}
        onEdit={handleEdit}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        isDuplicating={duplicateJobMutation.isPending}
        isDeleting={deleteJobMutation.isPending}
      />

      {/* ── Stats Row ─────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }} flexWrap="wrap">
        <JobStatCard icon={<PeopleAlt />} label="Ứng viên" value={job.applyCount ?? 0} color={theme.palette.primary.main} />
        <JobStatCard
          icon={<TrendingUp />}
          label="Ngày còn lại"
          value={daysUntilDeadline > 0 ? daysUntilDeadline : 0}
          color={daysUntilDeadline < 7 ? theme.palette.error.main : theme.palette.success.main}
        />
        <JobStatCard icon={<CalendarToday />} label="Đăng ngày" value={formatDate(job.createdAt)} color={theme.palette.info.main} />
      </Stack>

      {/* ── Main Content ──────────────────────────────────────────────── */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <JobRichTextSection title="Mô tả công việc" html={job.description} icon={<BusinessCenter sx={{ fontSize: 20 }} />} />
            <JobRichTextSection title="Yêu cầu ứng viên" html={job.requirements} icon={<WorkOutline sx={{ fontSize: 20 }} />} />
            <JobRichTextSection title="Quyền lợi" html={job.benefits} icon={<CheckCircle sx={{ fontSize: 20 }} />} />
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <JobDetailSidebar job={job} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default JobDetailPage;

