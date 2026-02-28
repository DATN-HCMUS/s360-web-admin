import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Card,
  TextField,
  Typography,
  Alert,
  Stack,
  Avatar,
  Chip,
  Divider,
  Paper,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { LoginRounded, PersonOutlined, LockOutlined } from '@mui/icons-material';
import { useAuth } from 'hooks/useAuth';
import { loginSchema, type LoginInput } from 'validations';
import { MOCK_USERS } from 'services/mockAuth';

const ROLE_COLOR: Record<string, 'error' | 'primary' | 'secondary' | 'default'> = {
  admin: 'error',
  manager: 'primary',
  mod: 'secondary',
};

export default function LoginPage() {
  const { login, isLoginLoading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginInput) => {
    login(data);
  };

  const quickLogin = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: { xs: 2, md: 4 },
      }}
    >
      <Box sx={{ maxWidth: 960, width: '100%' }}>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'stretch', flexDirection: { xs: 'column', md: 'row' } }}>

          {/* ── Left: Login Form Card ── */}
          <Card
            elevation={2}
            sx={{
              flex: '0 0 auto',
              width: { xs: '100%', md: 380 },
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Gradient hero banner */}
            <Box
              sx={(theme) => ({
                background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                py: 4,
                px: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
              })}
            >
              <Box
                sx={(theme) => ({
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  bgcolor: alpha(theme.palette.common.white, 0.15),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                })}
              >
                <LoginRounded sx={{ color: 'common.white', fontSize: 28 }} />
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" sx={{ color: 'common.white', fontWeight: 700 }}>
                  Welcome Back
                </Typography>
                <Typography variant="body2" sx={{ color: alpha('#fff', 0.75), mt: 0.5 }}>
                  Sign in to continue to your dashboard
                </Typography>
              </Box>
            </Box>

            {/* Form */}
            <Box sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={2.5}>
                  <TextField
                    {...register('email')}
                    label="Email Address"
                    type="email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    autoComplete="email"
                    slotProps={{
                      input: {
                        startAdornment: (
                          <PersonOutlined sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                        ),
                      },
                    }}
                  />

                  <TextField
                    {...register('password')}
                    label="Password"
                    type="password"
                    fullWidth
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    autoComplete="current-password"
                    slotProps={{
                      input: {
                        startAdornment: (
                          <LockOutlined sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                        ),
                      },
                    }}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={isLoginLoading}
                    sx={{ py: 1.25, fontWeight: 600, letterSpacing: 0.5 }}
                  >
                    {isLoginLoading ? 'Signing In…' : 'Sign In'}
                  </Button>
                </Stack>
              </Box>
            </Box>
          </Card>

          {/* ── Right: Demo Accounts ── */}
          <Paper
            elevation={2}
            sx={{
              flex: 1,
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              overflow: 'hidden',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h5" fontWeight={600}>Demo Accounts</Typography>
              <Chip label="Dev Only" color="default" size="small" variant="outlined" />
            </Box>

            <Alert severity="info" sx={{ py: 0.75 }}>
              Click any account to auto-fill credentials, then click <strong>Sign In</strong>.
            </Alert>

            <Stack spacing={1.5} sx={{ flex: 1 }}>
              {MOCK_USERS.map((mockUser) => (
                <Paper
                  key={mockUser.user.id}
                  elevation={0}
                  onClick={() => quickLogin(mockUser.email, mockUser.password)}
                  sx={(theme) => ({
                    p: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: alpha(theme.palette.primary.main, 0.04),
                      transform: 'translateY(-1px)',
                      boxShadow: theme.shadows[2],
                    },
                  })}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                      src={mockUser.user.avatar}
                      alt={mockUser.user.name}
                      sx={{ width: 40, height: 40 }}
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="subtitle2" noWrap>{mockUser.user.name}</Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {mockUser.email}
                      </Typography>
                    </Box>
                    <Stack alignItems="flex-end" spacing={0.5}>
                      <Chip
                        label={mockUser.user.role.toUpperCase()}
                        size="small"
                        color={ROLE_COLOR[mockUser.user.role] ?? 'default'}
                        variant="filled"
                        sx={{ fontWeight: 700, minWidth: 72 }}
                      />
                      <Typography variant="caption" color="text.disabled">
                        pw: {mockUser.password}
                      </Typography>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>

            <Divider />

            <Alert severity="warning" icon={false} sx={{ py: 0.75 }}>
              <Typography variant="caption">
                <strong>Note:</strong> Mock only. Set <code>USE_MOCK = false</code> in{' '}
                <code>services/authService.ts</code> for production.
              </Typography>
            </Alert>
          </Paper>

        </Box>
      </Box>
    </Box>
  );
}
