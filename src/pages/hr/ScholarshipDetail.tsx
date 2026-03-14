import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  CardActions
} from '@mui/material';
import { ArrowBack, Edit, Delete, OpenInNew, ContentCopy } from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { useScholarshipDetail, useDeleteScholarship, useDuplicateScholarship } from 'services/scholarshipService';
import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';

interface DetailItemProps {
  label: string;
  value: string | number | React.ReactNode;
}

const DetailItem = ({ label, value }: DetailItemProps) => (
  <Stack sx={{ mb: 2 }}>
    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ mt: 0.5 }}>
      {value}
    </Typography>
  </Stack>
);

export default function ScholarshipDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const { data: scholarship, isLoading } = useScholarshipDetail(id || '');
  const deleteMutation = useDeleteScholarship();
  const duplicateMutation = useDuplicateScholarship();

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteMutation.mutateAsync(id);
      navigate('/hr/scholarships');
    } catch (error) {
      console.error('Delete scholarship error:', error);
    }
  };

  const handleDuplicate = async () => {
    if (!id) return;
    try {
      await duplicateMutation.mutateAsync(id);
    } catch (error) {
      console.error('Duplicate scholarship error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'> = {
      draft: 'default',
      pending: 'warning',
      active: 'success',
      expired: 'error',
      closed: 'info'
    };
    return colors[status] || 'default';
  };

  if (isLoading) {
    return (
      <Stack direction="row" justifyContent="center" alignItems="center" sx={{ height: '100vh' }}>
        <CircularProgress />
      </Stack>
    );
  }

  if (!scholarship) {
    return (
      <Stack>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/hr/scholarships')} sx={{ mb: 2 }}>
          Back to Scholarships
        </Button>
        <Alert severity="error">Scholarship not found</Alert>
      </Stack>
    );
  }

  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/hr/scholarships')}>
            Back to Scholarships
          </Button>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<ContentCopy />} onClick={handleDuplicate} disabled={duplicateMutation.isPending}>
              Duplicate
            </Button>
            <Button variant="contained" startIcon={<Edit />} onClick={() => navigate(`/hr/scholarships/${id}/edit`)}>
              Edit
            </Button>
            <Button variant="contained" color="error" startIcon={<Delete />} onClick={() => setOpenDeleteDialog(true)}>
              Delete
            </Button>
          </Stack>
        </Stack>
      </Grid>

      {/* Basic Information */}
      <Grid size={{ xs: 12, md: 8 }}>
        <MainCard>
          <Stack spacing={3}>
            {/* Header */}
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
                <Chip label={scholarship.status} color={getStatusColor(scholarship.status)} />
              </Stack>
              <Divider />
            </Stack>

            {/* Description */}
            <Stack>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Description
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {scholarship.description || 'No description provided'}
              </Typography>
            </Stack>

            <Divider />

            {/* Financial Information */}
            <Stack>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Financial Information
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem label="Amount" value={`${scholarship.amountCurrency} $${scholarship.amount.toLocaleString()}`} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem label="Total Slots" value={scholarship.totalSlots} />
                </Grid>
              </Grid>
            </Stack>

            <Divider />

            {/* Dates */}
            <Stack>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Dates
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem label="Deadline" value={new Date(scholarship.deadline).toLocaleDateString()} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem label="Created" value={new Date(scholarship.createdAt).toLocaleDateString()} />
                </Grid>
              </Grid>
            </Stack>

            <Divider />

            {/* Requirements */}
            <Stack>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Requirements
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <DetailItem label="Minimum GPA" value={scholarship.minGPA} />
                </Grid>
              </Grid>
              {scholarship.targetMajors && scholarship.targetMajors.length > 0 && (
                <Stack sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Target Majors
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                    {scholarship.targetMajors.map((major, idx) => (
                      <Chip key={idx} label={major} />
                    ))}
                  </Stack>
                </Stack>
              )}
            </Stack>

            {scholarship.requirements && scholarship.requirements.length > 0 && (
              <>
                <Divider />
                <Stack>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Requirements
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
                    Benefits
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
        </MainCard>
      </Grid>

      {/* Statistics Sidebar */}
      <Grid size={{ xs: 12, md: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Statistics
            </Typography>
            <Stack spacing={2}>
              <Stack>
                <Typography variant="caption" color="text.secondary">
                  Total Applications
                </Typography>
                <Typography variant="h5">{scholarship.applicationCount || 0}</Typography>
              </Stack>
              <Divider />
              <Stack>
                <Typography variant="caption" color="text.secondary">
                  Awarded Count
                </Typography>
                <Typography variant="h5">{scholarship.awardedCount || 0}</Typography>
              </Stack>
              <Divider />
              <Stack>
                <Typography variant="caption" color="text.secondary">
                  Available Slots
                </Typography>
                <Typography variant="h5">{(scholarship.totalSlots || 0) - (scholarship.awardedCount || 0)}</Typography>
              </Stack>
            </Stack>
          </CardContent>
          <CardActions>
            <Button fullWidth variant="contained" startIcon={<OpenInNew />} onClick={() => navigate(`/hr/scholarships/${id}/applications`)}>
              View Applications
            </Button>
          </CardActions>
        </Card>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Scholarship</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this scholarship? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button
            onClick={() => {
              handleDelete();
              setOpenDeleteDialog(false);
            }}
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
