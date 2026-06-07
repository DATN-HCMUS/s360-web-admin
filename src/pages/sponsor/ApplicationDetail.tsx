/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Grid, Typography, Box, Stack, Button, IconButton, Divider, Chip, CircularProgress, Alert } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'config/constants';
import { useApplicationDetail, useUpdateApplicationStatus } from 'services/scholarshipService';
import { StudentScholarshipStatus } from 'types';
import { getStudentScholarshipStatusConfig } from 'utils/statusUtils';
import ScholarshipStatusDialog from 'components/scholarship/ScholarshipStatusDialog';
import ScholarshipActionButtons from 'components/scholarship/ScholarshipActionButtons';
import ApplicationInfoView from 'components/scholarship/ApplicationInfoView';
import { useCurrentAdminUser } from 'utils/authUser';

const ApplicationDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = useCurrentAdminUser();

  const { data: rawApplication, isLoading, isError, refetch } = useApplicationDetail(id);

  // Status change states
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState<StudentScholarshipStatus | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const application = useMemo(() => {
    if (!rawApplication) return null;

    const app = rawApplication;
    return {
      id: app.id,
      studentName: app.user?.user_profile?.full_name || 'N/A',
      studentId: app.user?.student_academic_profiles?.[0]?.student_code || app.user_id?.substring(0, 8).toUpperCase() || 'N/A',
      email: app.user?.account?.email || 'N/A',
      phone: app.user?.user_profile?.phone_number || 'N/A',
      university: app.user?.user_profile?.university || app.user?.student_academic_profiles?.[0]?.university || 'N/A',
      major: app.user?.user_profile?.major || app.user?.student_academic_profiles?.[0]?.major || 'N/A',
      year: app.user?.student_academic_profiles?.[0]?.current_year || 'N/A',
      gpa: Number(app.user?.student_academic_profiles?.[0]?.gpa || 0),
      summary: app.user?.user_profile?.summary || 'Không có tóm tắt hồ sơ.',
      note: app.note || 'Không có lời nhắn.',
      status: app.status,
      scholarshipName: app.scholarship?.name || 'Học bổng',
      documents:
        app.documents?.map((doc: any) => ({
          id: doc.id,
          name: doc.document?.document_name || 'Hồ sơ',
          url: doc.file_url
        })) || []
    };
  }, [rawApplication]);

  const updateStatusMutation = useUpdateApplicationStatus();

  const handleOpenStatusDialog = (status: StudentScholarshipStatus) => {
    setNextStatus(status);
    setFeedback('');
    setStatusDialogOpen(true);
  };

  const handleConfirmStatusChange = async () => {
    if (!id || !nextStatus) return;
    setIsUpdating(true);
    try {
      await updateStatusMutation.mutateAsync({
        id: id,
        payload: {
          status: nextStatus as any,
          feedback: feedback
        }
      });
      setStatusDialogOpen(false);
      refetch();
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !application) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        >
          Không thể tải chi tiết hồ sơ hoặc hồ sơ không tồn tại.
        </Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mt: 2 }}>
          Trở lại
        </Button>
      </Box>
    );
  }

  const statusConfig = getStudentScholarshipStatusConfig(application.status);

  return (
    <Grid container spacing={gridSpacing}>
      {/* Header */}
      <Grid size={12}>
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={2} alignItems="center">
            <IconButton onClick={() => navigate(-1)}>
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="h3" fontWeight={700}>
                Chi tiết hồ sơ ứng tuyển
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ứng viên: <strong>{application.studentName}</strong> • {application.scholarshipName}
              </Typography>
            </Box>
          </Stack>
          <Box>
            <Chip
              label={statusConfig.label}
              color={statusConfig.color as any}
              sx={{
                fontWeight: 700,
                px: 1,
                height: 32,
                bgcolor: statusConfig.color === 'default' ? 'grey.300' : `${statusConfig.color}.main`,
                color: 'common.black'
              }}
            />
          </Box>
        </Stack>
      </Grid>

      <Grid size={{ xs: 12, lg: 8 }}>
        <MainCard>
          <ApplicationInfoView application={application as any} />
        </MainCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 4 }}>
        <Stack spacing={gridSpacing}>
          <MainCard title="Thao tác xét duyệt">
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                Bạn đang xem hồ sơ ở trạng thái <strong>{statusConfig.label}</strong>. Hãy thực hiện các bước xét duyệt bên dưới.
              </Typography>
              <Divider />
              <ScholarshipActionButtons
                status={application.status as any}
                userRole={user?.role || ''}
                onAction={handleOpenStatusDialog}
                orientation="column"
              />
            </Stack>
          </MainCard>

          <MainCard title="Thông tin học bổng">
            <Stack spacing={1.5}>
              <Typography variant="subtitle1" fontWeight={700}>
                {application.scholarshipName}
              </Typography>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Nhà tài trợ
                </Typography>
                <Typography variant="body2">{rawApplication?.scholarship?.provider || 'N/A'}</Typography>
              </Box>
              <Button variant="outlined" fullWidth onClick={() => navigate(`/sponsor/scholarships/${rawApplication?.scholarship?.id}`)}>
                Xem chi tiết học bổng
              </Button>
            </Stack>
          </MainCard>
        </Stack>
      </Grid>

      <ScholarshipStatusDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        onConfirm={handleConfirmStatusChange}
        studentName={application.studentName}
        targetStatus={nextStatus!}
        feedback={feedback}
        setFeedback={setFeedback}
        isUpdating={isUpdating}
      />
    </Grid>
  );
};

export default ApplicationDetail;
