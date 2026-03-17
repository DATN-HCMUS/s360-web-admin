import { Typography, Paper, Stack } from '@mui/material';
import { RateReview } from '@mui/icons-material';

const ReviewsPage = () => {
  return (
    <Stack>
      <Typography variant="h3" gutterBottom>
        Đánh giá
      </Typography>
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <RateReview sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Quản lý Đánh giá
        </Typography>
        <Typography color="text.secondary">Trang đánh giá ứng viên, quản lý feedback và xếp hạng.</Typography>
      </Paper>
    </Stack>
  );
};

export default ReviewsPage;

