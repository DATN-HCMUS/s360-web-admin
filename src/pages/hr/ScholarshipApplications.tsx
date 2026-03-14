import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Grid,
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
  Alert,
  Chip,
  TextField,
  MenuItem
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useGetApplications, useScholarshipDetail } from 'services/scholarshipService';
import { useState } from 'react';

interface Application {
  id: string;
  scholarshipId: string;
  studentName: string;
  email: string;
  phone: string;
  gpa: number;
  major: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

const getStatusColor = (status: string) => {
  const colors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'> = {
    submitted: 'primary',
    under_review: 'warning',
    approved: 'success',
    rejected: 'error'
  };
  return colors[status] || 'default';
};

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    submitted: 'Submitted',
    under_review: 'Under Review',
    approved: 'Approved',
    rejected: 'Rejected'
  };
  return labels[status] || status;
};

export default function ScholarshipApplications() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data: scholarship, isLoading: isLoadingScholarship } = useScholarshipDetail(id || '');
  const { data: applicationsData, isLoading: isLoadingApplications } = useGetApplications(id || '', {
    page: page + 1,
    limit: rowsPerPage,
    status: statusFilter as any
  });

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const isLoading = isLoadingScholarship || isLoadingApplications;
  const applications = ((applicationsData?.data || []) as unknown) as Application[];
  const totalApplications = applicationsData?.total || 0;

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
                        <TableCell>Student Name</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell align="center">GPA</TableCell>
                        <TableCell>Major</TableCell>
                        <TableCell align="center">Status</TableCell>
                        <TableCell align="right">Submitted Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {applications.length > 0 ? (
                        applications.map((application) => (
                          <TableRow key={application.id}>
                            <TableCell>
                              <Typography variant="body2">{application.studentName}</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{application.email}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="body2">{application.gpa.toFixed(2)}</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">{application.major}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip label={getStatusLabel(application.status)} color={getStatusColor(application.status)} size="small" />
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="caption">{new Date(application.createdAt).toLocaleDateString()}</Typography>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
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
    </Grid>
  );
}
