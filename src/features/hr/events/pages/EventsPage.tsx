import { Typography, Paper, Stack } from '@mui/material';
import { Event } from '@mui/icons-material';

const EventsPage = () => {
  return (
    <Stack>
      <Typography variant="h3" gutterBottom>
        Sự kiện
      </Typography>
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <Event sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Quản lý Sự kiện
        </Typography>
        <Typography color="text.secondary">Trang quản lý các sự kiện tuyển dụng, ngày hội việc làm và workshop.</Typography>
      </Paper>
    </Stack>
  );
};

export default EventsPage;

