import { useParams, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Paper,
  Stack,
  Typography,
  Chip,
  TextField,
  MenuItem
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useApplicationDetail, useGetApplications, useScholarshipDetail, useUpdateApplicationStatus } from 'features/hr/scholarships';
import { useEffect, useMemo, useState } from 'react';
import { DataEmptyState, DataLoadingState } from 'shared/ui/components/DataStates';
import PageShell from 'shared/ui/components/PageShell';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import type { HrApplicationActionStatus, HrScholarshipApplicationItem, HrScholarshipApplicationsParams } from 'features/hr/scholarships';
import { getApplicationStatusColor, getApplicationStatusLabel } from '../constants/applicationStatus';
import ApplicationDetailDialog from '../components/ApplicationDetailDialog';
import { useTranslation } from 'react-i18next';

export default function ScholarshipApplications() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string>('');
  const [nextStatus, setNextStatus] = useState<HrApplicationActionStatus>('under_review');
  const [statusFeedback, setStatusFeedback] = useState('');

  const statusParam: HrScholarshipApplicationsParams['status'] =
    statusFilter === 'submitted' || statusFilter === 'under_review' || statusFilter === 'approved' || statusFilter === 'rejected'
      ? statusFilter
      : undefined;

  const { data: scholarship, isLoading: isLoadingScholarship } = useScholarshipDetail(id || '');
  const {
    data: applicationsData,
    isLoading: isLoadingApplications,
    refetch: refetchApplications
  } = useGetApplications(id || '', {
    page: page + 1,
    limit: rowsPerPage,
    status: statusParam
  });
  const {
    data: applicationDetail,
    isLoading: isLoadingApplicationDetail,
    refetch: refetchApplicationDetail
  } = useApplicationDetail(id || '', selectedApplicationId);
  const updateApplicationStatusMutation = useUpdateApplicationStatus();

  const applications = useMemo(() => (applicationsData?.items || []) as HrScholarshipApplicationItem[], [applicationsData?.items]);
  const totalApplications = applicationsData?.total || 0;

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenApplicationDetail = (applicationId: string) => {
    setSelectedApplicationId(applicationId);
    setOpenDetailDialog(true);
  };

  const handleCloseApplicationDetail = () => {
    if (updateApplicationStatusMutation.isPending) return;
    setOpenDetailDialog(false);
    setSelectedApplicationId('');
    setStatusFeedback('');
  };

  const handleUpdateStatus = async () => {
    if (!id || !selectedApplicationId) return;

    await updateApplicationStatusMutation.mutateAsync({
      scholarshipId: id,
      applicationId: selectedApplicationId,
      status: nextStatus,
      feedback: statusFeedback.trim() || undefined
    });

    setOpenDetailDialog(false);
    setStatusFeedback('');
    await Promise.all([refetchApplications(), refetchApplicationDetail()]);
  };

  useEffect(() => {
    if (!applicationDetail) return;
    if (applicationDetail.status === 'submitted') {
      setNextStatus('under_review');
    } else {
      setNextStatus(applicationDetail.status);
    }
    setStatusFeedback(applicationDetail.feedback || '');
  }, [applicationDetail]);

  const isLoading = isLoadingScholarship || isLoadingApplications;

  return (
    <PageShell
      eyebrow={
        <Button startIcon={<ArrowBack />} onClick={() => navigate(`/hr/scholarships/${id}`)} size="small">
          {t('scholarships.backToScholarship', 'Quay lại học bổng')}
        </Button>
      }
      title={t('scholarships.applicationsTitle')}
      subtitle={scholarship ? t('scholarships.applicationsFor', 'Ứng tuyển cho: {{title}}', { title: scholarship.title }) : t('common.loading', 'Đang tải...')}
    >
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        {isLoading ? (
          <DataLoadingState message={t('scholarships.loadingApplications')} sx={{ py: 4 }} />
        ) : (
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {t('scholarships.totalApplicationsCount', 'Tổng số đơn: {{count}}', { count: totalApplications })}
            </Typography>
            {/* Filter */}
            <TextField
              select
              label={t('fields.filterByStatus')}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{ maxWidth: 250 }}
              size="small"
            >
              <MenuItem value="">{t('scholarships.status.all', 'Tất cả trạng thái')}</MenuItem>
              <MenuItem value="submitted">{t('scholarships.status.submitted', 'Đã nộp')}</MenuItem>
              <MenuItem value="under_review">{t('scholarships.status.under_review', 'Đang xét duyệt')}</MenuItem>
              <MenuItem value="approved">{t('scholarships.status.approved', 'Đã duyệt')}</MenuItem>
              <MenuItem value="rejected">{t('scholarships.status.rejected', 'Từ chối')}</MenuItem>
            </TextField>

            {/* Applications Table */}
            {applications.length > 0 ? (
              <>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead sx={{ backgroundColor: 'action.hover' }}>
                      <TableRow>
                        <TableCell>{t('scholarships.tableHeaderCandidate', 'Ứng viên')}</TableCell>
                        <TableCell>{t('fields.email', 'Email')}</TableCell>
                        <TableCell align="center">{t('common.status', 'Trạng thái')}</TableCell>
                        <TableCell>{t('scholarships.tableHeaderSubmittedAt', 'Thời điểm nộp')}</TableCell>
                        <TableCell align="right">{t('common.actions', 'Thao tác')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {applications.map((application) => (
                        <TableRow key={application.id}>
                          <TableCell>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Avatar src={application.studentAvatarUrl || undefined}>
                                {application.studentFullName?.charAt(0) || 'S'}
                              </Avatar>
                              <Stack spacing={0.25}>
                                <Typography variant="body2" fontWeight={600}>
                                  {application.studentFullName || t('scholarships.unknownCandidate', 'Ứng viên chưa rõ')}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {application.studentId}
                                </Typography>
                              </Stack>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{application.studentEmail || '-'}</Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={getApplicationStatusLabel(application.status, t)}
                              color={getApplicationStatusColor(application.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{formatDateTimeSafe(application.submittedAt)}</Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Button size="small" variant="outlined" onClick={() => handleOpenApplicationDetail(application.id)}>
                              {t('scholarships.viewOrChangeStatus', 'Xem / đổi trạng thái')}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Pagination */}
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25]}
                  component="div"
                  count={totalApplications}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </>
            ) : (
              <DataEmptyState title={t('scholarships.noApplications')} message={t('scholarships.applicationsNotFound', 'Không tìm thấy đơn ứng tuyển')} sx={{ py: 4 }} />
            )}
          </Stack>
        )}
      </Paper>

      <ApplicationDetailDialog
        open={openDetailDialog}
        onClose={handleCloseApplicationDetail}
        isLoading={isLoadingApplicationDetail}
        applicationDetail={applicationDetail}
        nextStatus={nextStatus}
        onNextStatusChange={setNextStatus}
        statusFeedback={statusFeedback}
        onStatusFeedbackChange={setStatusFeedback}
        onSubmit={handleUpdateStatus}
        isSubmitting={updateApplicationStatusMutation.isPending}
      />
    </PageShell>
  );
}
