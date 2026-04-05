import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AdminPanelSettingsRounded,
  LockOutlined,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import { useMutation } from '@tanstack/react-query';
import { useAppDispatch } from 'app/store/hooks';
import { setAdminCredentials } from 'app/store/slices/adminAuthSlice';
import { authApi } from 'features/auth';
import { getRoleDashboardRoute } from 'shared/access-control/rbac/routeAccess';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';

export default function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const inviteToken = searchParams.get('token');
    if (inviteToken) setToken(inviteToken);
  }, [searchParams]);

  const acceptMutation = useMutation({
    mutationFn: () => authApi.acceptInvite(token, password),
    onSuccess: (data) => {
      let role = 'HR';
      try {
        const decoded = jwtDecode<{ role?: string }>(data.access_token);
        role = decoded.role || 'HR';
      } catch {
        // fallback to default role
      }
      dispatch(
        setAdminCredentials({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          role
        })
      );
      notifySuccess('Invite accepted.');
      navigate(getRoleDashboardRoute(role));
    },
    onError: (error) => {
      const parsed = parseApiError(error, 'Failed to accept invite.');
      notifyError(parsed.message);
    }
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) {
      notifyError('Invite token is required.');
      return;
    }
    if (!password || password.length < 8) {
      notifyError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      notifyError('Passwords do not match.');
      return;
    }
    acceptMutation.mutate();
  };

  return (
    <Stack
      sx={{
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        background: (theme) =>
          `radial-gradient(ellipse at 60% 0%, ${alpha(theme.palette.primary.dark, 0.14)} 0%, transparent 60%),
           radial-gradient(ellipse at 10% 100%, ${alpha(theme.palette.secondary.dark, 0.1)} 0%, transparent 55%)`,
        p: { xs: 2, md: 4 }
      }}
    >
      <Stack sx={{ maxWidth: 440, width: '100%' }}>
        <Stack direction="row" justifyContent="center" sx={{ mb: 3 }}>
          <Chip
            icon={<AdminPanelSettingsRounded sx={{ fontSize: '1rem !important' }} />}
            label="Accept Invite"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600, px: 1, letterSpacing: 0.5 }}
          />
        </Stack>

        <Card elevation={3} sx={{ overflow: 'hidden', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Paper
            square
            elevation={0}
            sx={(theme) => ({
              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 60%, ${theme.palette.secondary.main} 100%)`,
              py: 3.5,
              px: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1.5,
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: -40,
                right: -40,
                width: 160,
                height: 160,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.06)
              }
            })}
          >
            <Box
              sx={(theme) => ({
                width: 56,
                height: 56,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.18),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1.5px solid ${alpha(theme.palette.common.white, 0.25)}`,
                zIndex: 1
              })}
            >
              <AdminPanelSettingsRounded sx={{ color: 'common.white', fontSize: 26 }} />
            </Box>
            <Stack alignItems="center" sx={{ zIndex: 1 }}>
              <Typography variant="h4" sx={{ color: 'common.white', fontWeight: 700, letterSpacing: -0.5 }}>
                Complete your invite
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#fff', 0.72), mt: 0.5 }}>
                Set a password to activate your account.
              </Typography>
            </Stack>
          </Paper>

          <Stack sx={{ p: 4 }}>
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField
                  label="Invite token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  fullWidth
                  required
                />
                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  fullWidth
                  required
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end" size="small">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />
                <TextField
                  label="Confirm password"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  fullWidth
                  required
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowConfirm((prev) => !prev)} edge="end" size="small">
                            {showConfirm ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={acceptMutation.isPending}
                >
                  {acceptMutation.isPending ? 'Accepting...' : 'Accept invite'}
                </Button>

                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  Already have an account? <Link to="/auth/login">Sign in</Link>
                </Alert>
              </Stack>
            </Box>
          </Stack>
        </Card>
      </Stack>
    </Stack>
  );
}
