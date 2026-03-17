import { useParams, useNavigate } from 'react-router-dom';
import { Button, Grid, Stack, CircularProgress, Alert } from '@mui/material';
import { ArrowBack, Edit, Delete, ContentCopy } from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { useScholarshipDetail, useDeleteScholarship, useDuplicateScholarship } from 'features/hr/scholarships';
import { ScholarshipDeleteDialog, ScholarshipDetailContent, ScholarshipStatsSidebar } from '../components';
import { useState } from 'react';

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
            <Button
              variant="contained"
              startIcon={<Edit />}
              onClick={() =>
                navigate(`/hr/scholarships/${id}/edit`, {
                  state: scholarship ? { scholarshipPrefill: scholarship } : undefined
                })
              }
            >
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
          <ScholarshipDetailContent scholarship={scholarship} />
        </MainCard>
      </Grid>

      {/* Statistics Sidebar */}
      <Grid size={{ xs: 12, md: 4 }}>
        <ScholarshipStatsSidebar scholarship={scholarship} onViewApplications={() => navigate(`/hr/scholarships/${id}/applications`)} />
      </Grid>

      {/* Delete Confirmation Dialog */}
      <ScholarshipDeleteDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={() => {
          handleDelete();
          setOpenDeleteDialog(false);
        }}
        isPending={deleteMutation.isPending}
      />
    </Grid>
  );
}

