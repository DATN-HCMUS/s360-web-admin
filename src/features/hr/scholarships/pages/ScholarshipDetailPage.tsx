/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Grid, Stack } from '@mui/material';
import { notifyError } from 'utils/notification';
import { ArrowBack, Edit, Delete, ContentCopy } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import { useScholarshipDetail, useDeleteScholarship, useDuplicateScholarship } from 'features/hr/scholarships';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { ScholarshipDeleteDialog, ScholarshipDetailContent, ScholarshipStatsSidebar } from '../components';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function ScholarshipDetail() {
  const { t } = useTranslation();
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
      notifyError('Không thể xóa học bổng. Vui lòng thử lại.');
    }
  };

  const handleDuplicate = async () => {
    if (!id) return;
    try {
      await duplicateMutation.mutateAsync(id);
    } catch (error) {
      notifyError('Không thể nhân bản học bổng. Vui lòng thử lại.');
    }
  };

  if (isLoading) {
    return <DataLoadingState message={t('scholarships.loadingDetail')} sx={{ minHeight: '70vh' }} />;
  }

  if (!scholarship) {
    return (
      <Stack>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/hr/scholarships')} sx={{ mb: 2 }}>
          Quay lại danh sách học bổng
        </Button>
        <DataErrorState message={t('scholarships.notFound')} sx={{ p: 0 }} />
      </Stack>
    );
  }

  return (
    <PageShell
      eyebrow={
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/hr/scholarships')} size="small">
          Quay lại danh sách học bổng
        </Button>
      }
      title={scholarship.title}
      actions={
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<ContentCopy />} onClick={handleDuplicate} disabled={duplicateMutation.isPending}>
            Nhân bản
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
            Chỉnh sửa
          </Button>
          <Button variant="contained" color="error" startIcon={<Delete />} onClick={() => setOpenDeleteDialog(true)}>
            Xóa
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={3}>
        {/* Basic Information */}
        <Grid size={{ xs: 12, md: 8 }}>
          <ScholarshipDetailContent scholarship={scholarship} />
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
    </PageShell>
  );
}
