import { useParams, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Link,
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
  CircularProgress,
  Chip,
  TextField,
  MenuItem,
  Divider
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useApplicationDetail, useGetApplications, useScholarshipDetail, useUpdateApplicationStatus } from 'features/hr/scholarships';
import { useEffect, useMemo, useState } from 'react';
import type {
  HrApplicationActionStatus,
  HrApplicationStatus,
  HrScholarshipApplicationItem,
  HrScholarshipApplicationsParams
} from 'features/hr/scholarships';

const getStatusColor = (status: HrApplicationStatus) => {
  const colors: Record<HrApplicationStatus, 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'> = {
    submitted: 'primary',
    under_review: 'warning',
    approved: 'success',
    rejected: 'error'
  };
  return colors[status] || 'default';
};

const getStatusLabel = (status: HrApplicationStatus) => {
  const labels: Record<HrApplicationStatus, string> = {
    submitted: 'Submitted',
    under_review: 'Under Review',
    approved: 'Approved',
    rejected: 'Rejected'
  };
  return labels[status] || status;
};

const formatDateTime = (value?: string | null) => {
  if (!value) return '-';
  return new Date(value).toLocaleString();
};

const actionStatusOptions: Array<{ value: HrApplicationActionStatus; label: string }> = [
  { value: 'under_review', label: 'Under Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' }
];

export default function ScholarshipApplications() {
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
    <Grid container spacing={3}>
      <Grid size={12}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(`/hr/scholarships/${id}`)} sx={{ mb: 2 }}>
          Back to Scholarship
        </Button>
      </Grid>
      <Grid size={12}>
        <Stack spacing={2}>
          <Stack spacing={0.5}>
            <Typography variant="h3">Scholarship Applications</Typography>
            <Typography variant="body2" color="text.secondary">
              Applications for: {scholarship?.title || 'Loading...'}
            </Typography>
          </Stack>

          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
            {isLoading ? (
              <Stack direction="row" justifyContent="center" sx={{ py: 4 }}>
                <CircularProgress />
              </Stack>
            ) : (
              <Stack spacing={2}>
                <Typography variant="body2" color="text.secondary">
                  Total Applications: {totalApplications}
                </Typography>
                {/* Filter */}
                <TextField
                  select
                  label="Filter by Status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                  sx={{ maxWidth: 250 }}
                  size="small"
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="submitted">Submitted</MenuItem>
                  <MenuItem value="under_review">Under Review</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </TextField>

                {/* Applications Table */}
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead sx={{ backgroundColor: 'action.hover' }}>
                      <TableRow>
                        <TableCell>Student</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell align="center">Status</TableCell>
                        <TableCell>Submitted At</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {applications.length > 0 ? (
                        applications.map((application) => (
                          <TableRow key={application.id}>
                            <TableCell>
                              <Stack direction="row" spacing={1.5} alignItems="center">
                                <Avatar src={application.studentAvatarUrl || undefined}>
                                  {application.studentFullName?.charAt(0) || 'S'}
                                </Avatar>
                                <Stack spacing={0.25}>
                                  <Typography variant="body2" fontWeight={600}>
                                    {application.studentFullName || 'Unknown Student'}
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
                              <Chip label={getStatusLabel(application.status)} color={getStatusColor(application.status)} size="small" />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{formatDateTime(application.submittedAt)}</Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Button size="small" variant="outlined" onClick={() => handleOpenApplicationDetail(application.id)}>
                                View / Change Status
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                            <Typography color="text.secondary">No applications found</Typography>
                          </TableCell>
                        </TableRow>
                      )}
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
              </Stack>
            )}
          </Paper>
        </Stack>
      </Grid>

      <Dialog open={openDetailDialog} onClose={handleCloseApplicationDetail} maxWidth="sm" fullWidth>
        <DialogTitle>Application Detail</DialogTitle>
        <DialogContent dividers>
          {isLoadingApplicationDetail ? (
            <Stack direction="row" justifyContent="center" sx={{ py: 2 }}>
              <CircularProgress size={28} />
            </Stack>
          ) : !applicationDetail ? (
            <Typography color="text.secondary">Application not found.</Typography>
          ) : (
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <Stack spacing={0.5}>
                <Typography variant="subtitle2">Student</Typography>
                <Typography variant="body2">{applicationDetail.studentFullName || 'Unknown Student'}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {applicationDetail.studentEmail || '-'}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="subtitle2">Current Status:</Typography>
                <Chip label={getStatusLabel(applicationDetail.status)} color={getStatusColor(applicationDetail.status)} size="small" />
              </Stack>

              <Typography variant="body2">Submitted At: {formatDateTime(applicationDetail.submittedAt)}</Typography>
              <Typography variant="body2">Decision Date: {formatDateTime(applicationDetail.decisionDate)}</Typography>
              <Typography variant="body2">Updated At: {formatDateTime(applicationDetail.updatedAt)}</Typography>
              <Typography variant="body2">
                Awarded Amount: {applicationDetail.awardedAmount !== null ? applicationDetail.awardedAmount.toLocaleString() : '-'}
              </Typography>

              <Typography variant="body2">Note: {applicationDetail.note || '-'}</Typography>

              <Typography variant="body2">
                Submitted Form:{' '}
                {applicationDetail.submittedFormUrl ? (
                  <Link href={applicationDetail.submittedFormUrl} target="_blank" rel="noopener noreferrer" underline="hover">
                    Open form
                  </Link>
                ) : (
                  '-'
                )}
              </Typography>

              <Divider />

              <Typography variant="subtitle2">Change Status</Typography>

              <TextField
                select
                label="New Status"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value as HrApplicationActionStatus)}
                size="small"
                fullWidth
              >
                {actionStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Feedback"
                value={statusFeedback}
                onChange={(event) => setStatusFeedback(event.target.value)}
                multiline
                minRows={3}
                fullWidth
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseApplicationDetail} disabled={updateApplicationStatusMutation.isPending}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateStatus}
            disabled={updateApplicationStatusMutation.isPending || isLoadingApplicationDetail || !applicationDetail}
          >
            {updateApplicationStatusMutation.isPending ? 'Updating...' : 'Update Status'}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
