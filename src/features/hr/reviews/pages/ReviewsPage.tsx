import { Typography, Paper } from '@mui/material';
import { RateReview } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';

const ReviewsPage = () => {
  return (
    <PageShell
      eyebrow="Vận hành tuyển dụng"
      title="Đánh giá"
      subtitle="Đánh giá ứng viên, quản lý feedback và xếp hạng."
    >
      <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
        <RateReview sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5">Quản lý Đánh giá</Typography>
      </Paper>
    </PageShell>
  );
};

export default ReviewsPage;
