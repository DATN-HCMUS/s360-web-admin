import { Box, Typography, Paper } from '@mui/material';
import { PeopleAlt } from '@mui/icons-material';

const Candidates = () => {
  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        Ứng viên
      </Typography>
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <PeopleAlt sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Quản lý Ứng viên
        </Typography>
        <Typography color="text.secondary">Trang quản lý danh sách ứng viên, xem hồ sơ và theo dõi trạng thái.</Typography>
      </Paper>
    </Box>
  );
};

export default Candidates;
