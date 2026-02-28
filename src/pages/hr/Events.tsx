import { Box, Typography, Paper } from '@mui/material';
import { Event } from '@mui/icons-material';

const Events = () => {
  return (
    <Box>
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
    </Box>
  );
};

export default Events;
