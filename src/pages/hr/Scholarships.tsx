import { Box, Typography, Paper } from '@mui/material';
import { School } from '@mui/icons-material';

const Scholarships = () => {
  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        Học bổng
      </Typography>
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <School sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Quản lý Học bổng
        </Typography>
        <Typography color="text.secondary">Trang quản lý các chương trình học bổng, tạo mới và theo dõi tiến trình.</Typography>
      </Paper>
    </Box>
  );
};

export default Scholarships;
