import { useState, useEffect } from 'react';
import { Typography, Paper, CircularProgress, Alert } from '@mui/material';
import apiClient from 'services/api';

const TestAccessPage = () => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiClient.get('/admin/hr/test-access');
        setData(response.data);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || 'Lỗi khi gọi API');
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
            {data.message}
          </Typography>
          <pre style={{ backgroundColor: '#f5f5f5', padding: '15px', borderRadius: '4px', overflowX: 'auto' }}>
            {JSON.stringify(data.user, null, 2)}
          </pre>
        </Alert>
      )}
    </Paper>
  );
};

export default TestAccessPage;
