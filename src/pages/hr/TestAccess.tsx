import { useState, useEffect } from 'react';
import { Typography, Paper, CircularProgress, Alert, Box } from '@mui/material';
import apiClient from 'services/api';

const TestAccessPage = () => {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiClient.get<{ message: string; user?: Record<string, unknown> }>('/admin/hr/test-access');
        setData(response.data as Record<string, unknown>);
      } catch (err: unknown) {
        const error = err as { response?: { data?: { message?: string } }; message?: string };
        setError(error.response?.data?.message || error.message || 'Lỗi khi gọi API');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Paper sx={{ p: 4, m: 4 }}>
      <Typography variant="h3" gutterBottom>
        Test HR Access Endpoint
      </Typography>

      {loading && <CircularProgress />}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {data && (
        <Alert severity="success" sx={{ mt: 2 }}>
          <Typography variant="h5" gutterBottom>
            {typeof data.message === 'string' ? data.message : String(data.message)}
          </Typography>
          <Box
            component="pre"
            sx={{
              bgcolor: 'action.hover',
              color: 'text.primary',
              p: 2,
              borderRadius: 1,
              overflowX: 'auto',
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            {JSON.stringify(data.user, null, 2)}
          </Box>
        </Alert>
      )}
    </Paper>
  );
};

export default TestAccessPage;
