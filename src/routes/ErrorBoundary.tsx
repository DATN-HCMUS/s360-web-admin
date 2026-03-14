import { isRouteErrorResponse, useRouteError, useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import { Box, Button, Card, CardContent, Typography, Stack } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import EngineeringIcon from '@mui/icons-material/Engineering';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

// ==============================|| ELEMENT ERROR - COMMON ||============================== //

export default function ErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();
  const theme = useTheme();

  const handleHome = () => {
    navigate('/');
  };

  let title = 'Something went wrong';
  let message = 'An unexpected error occurred.';
  let icon = <ErrorOutlineIcon sx={{ fontSize: 100, color: theme.palette.error.main }} />;

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = 'Page Not Found';
      message = 'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.';
      icon = (
        <Typography variant="h1" sx={{ fontSize: '8rem', fontWeight: 700, color: theme.palette.primary.main }}>
          404
        </Typography>
      );
    } else if (error.status === 401) {
      title = 'Unauthorized';
      message = "You don't have permission to access this page.";
      icon = (
        <Typography variant="h1" sx={{ fontSize: '8rem', fontWeight: 700, color: theme.palette.warning.main }}>
          401
        </Typography>
      );
    } else if (error.status === 503) {
      title = 'Service Unavailable';
      message = 'Our servers are currently unavailable. Please try again later.';
      icon = <EngineeringIcon sx={{ fontSize: 100, color: theme.palette.warning.main }} />;
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        bgcolor: theme.palette.background.default
      }}
    >
      <Card sx={{ maxWidth: 500, boxShadow: 'none', borderRadius: 2 }}>
        <CardContent>
          <Stack spacing={3} alignItems="center" textAlign="center">
            {icon}
            <Box>
              <Typography variant="h2" gutterBottom>
                {title}
              </Typography>
              <Typography variant="body1" color="textSecondary">
                {message}
              </Typography>
              {import.meta.env.DEV && error instanceof Error && (
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    mt: 1,
                    p: 1,
                    bgcolor: 'grey.100',
                    borderRadius: 1,
                    fontFamily: 'monospace',
                    textAlign: 'left',
                    wordBreak: 'break-word'
                  }}
                >
                  {error.message}
                </Typography>
              )}
            </Box>
            <Button variant="contained" color="primary" size="large" startIcon={<HomeIcon />} onClick={handleHome}>
              Back to Home
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
