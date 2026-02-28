import { Box, Typography, Paper } from '@mui/material';
import { Work } from '@mui/icons-material';

const Jobs = () => {
  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        Việc làm
      </Typography>
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <Work sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Quản lý Việc làm
        </Typography>
        <Typography color="text.secondary">Trang quản lý danh sách việc làm, tạo mới và chỉnh sửa tin tuyển dụng.</Typography>
      </Paper>
    </Box>
  );
};

export default Jobs;
