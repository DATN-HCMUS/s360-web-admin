import { Typography, Paper, Stack } from '@mui/material';
import { VideoCall } from '@mui/icons-material';

const InterviewsPage = () => {
  return (
    <Stack>
      <Typography variant="h3" gutterBottom>
        Phỏng vấn
      </Typography>
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <VideoCall sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Quản lý Phỏng vấn
        </Typography>
        <Typography color="text.secondary">Trang lên lịch phỏng vấn, quản lý lịch hẹn và kết quả phỏng vấn.</Typography>
      </Paper>
    </Stack>
  );
};

export default InterviewsPage;

