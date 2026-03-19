import { lazy, Suspense, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Alert,
  Grid,
  Stack,
  Tabs,
  Tab,
  Badge,
  Skeleton,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import {
  BusinessCenter,
  CalendarToday,
  CheckCircle,
  PeopleAlt,
  TrendingUp,
  WorkOutline,
  InfoOutlined,
} from '@mui/icons-material';
import { useJob, useDeleteJob, useDuplicateJob } from 'features/hr/jobs';
import {
  JobDetailHeader,
  JobDetailSidebar,
  JobDetailSkeleton,
  JobRichTextSection,
  JobStatCard,
} from '../components';
import JobCandidatesTab from '../components/JobCandidatesTab';
import { formatDate } from '../utils/formatters';

// Lazy-load AI candidates section — defers AI matching bundle until needed
const JobCandidatesSection = lazy(() => import('../components/JobCandidatesSection'));

// ── Tab Panel helper ──────────────────────────────────────────────────────────
interface TabPanelProps {
  children?: React.ReactNode;
  value: number;
  index: number;
}
const TabPanel = ({ children, value, index }: TabPanelProps) => (
  <Box role="tabpanel" hidden={value !== index} sx={{ pt: 3 }}>
    {value === index && children}
  </Box>
);

const JobDetailPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState(0);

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

      {/* ── Tabs ──────────────────────────────────────────────────────── */}
      <Box
        sx={{
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          overflow: 'hidden',
          bgcolor: 'background.paper',
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{
            px: 2,
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minHeight: 52 },
            '& .Mui-selected': { color: theme.palette.primary.main },
            '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' },
          }}
        >
          <Tab
            icon={<InfoOutlined sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Thông tin"
            id="tab-info"
          />
          <Tab
            icon={
              <Badge
                badgeContent={job.applyCount ?? 0}
                color="primary"
                max={99}
                sx={{ '& .MuiBadge-badge': { fontSize: '0.65rem', height: 16, minWidth: 16 } }}
              >
                <PeopleAlt sx={{ fontSize: 18 }} />
              </Badge>
            }
            iconPosition="start"
            label="Ứng viên"
            id="tab-candidates"
          />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* ── Tab 0: Job Info ── */}
          <TabPanel value={activeTab} index={0}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 8 }}>
                <Stack spacing={3}>
                  <JobRichTextSection
                    title="Mô tả công việc"
                    html={job.description}
                    icon={<BusinessCenter sx={{ fontSize: 20 }} />}
                  />
                  <JobRichTextSection
                    title="Yêu cầu ứng viên"
                    html={job.requirements}
                    icon={<WorkOutline sx={{ fontSize: 20 }} />}
                  />
                  <JobRichTextSection
                    title="Quyền lợi"
                    html={job.benefits}
                    icon={<CheckCircle sx={{ fontSize: 20 }} />}
                  />
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <JobDetailSidebar job={job} />
              </Grid>
            </Grid>
          </TabPanel>

          {/* ── Tab 1: Applied Candidates ── */}
          <TabPanel value={activeTab} index={1}>
            {id && <JobCandidatesTab jobId={id} />}
          </TabPanel>
        </Box>
      </Box>

      {/* ── AI Suggested Candidates — lazy loaded after main content ── */}
      <Suspense fallback={
        <Stack spacing={1.5} sx={{ mt: 3, p: 3 }}>
          {[...Array(3)].map((_, i) => (
            <Stack key={i} direction="row" spacing={1.5} alignItems="center">
              <Skeleton variant="circular" width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="35%" height={20} />
                <Skeleton width="55%" height={16} />
              </Box>
            </Stack>
          ))}
        </Stack>
      }>
        <JobCandidatesSection jobId={id ?? ''} />
      </Suspense>
    </Box>
  );
};

export default JobDetailPage;
