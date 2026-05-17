import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  Card,
  TextField,
  Typography,
  Stack,
  Divider,
  InputAdornment,
  IconButton,
  Avatar,
  Chip,
  Paper,
  Alert,
  Collapse
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AdminPanelSettingsRounded,
  EmailOutlined,
  LockOutlined,
  Visibility,
  VisibilityOff,
  BugReportOutlined,
  ExpandMore,
  ExpandLess
} from '@mui/icons-material';
import { useAdminAuth } from 'features/auth';
import { loginSchema, type LoginInput } from '../../login/validation/loginSchema';
import { getFieldErrorMessage, parseApiError } from 'shared/api/error';

const IS_DEV = import.meta.env.DEV;

type DevAccount = {
  email: string;
  password: string;
  user: {
    id: string;
    role: string;
    name: string;
    avatar?: string;
  };
};

const ROLE_COLOR: Record<string, 'error' | 'primary' | 'secondary' | 'warning' | 'info' | 'default'> = {
  admin: 'error',
  manager: 'primary',
  manager_clubs: 'info',
  hr: 'warning',
  mod: 'secondary'
};

const ROLE_LABEL: Record<string, string> = {
  admin: 'Root Admin',
  manager_clubs: 'Trưởng nhóm CLB',
  hr: 'HR',
  mod: 'Moderator',
  manager: 'Manager',
  user: 'User'
};

/** Dev panel: one account per role we need to preview (no API). */
const PREFERRED_DEV_EMAILS = ['club@example.com', 'admin@example.com', 'hr@example.com', 'mod@example.com', 'manager@example.com'];

export default function LoginPage() {
  const { t } = useTranslation();
  const { adminLogin, isLoginLoading, isLoginError, loginErrorMessage } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showDevPanel, setShowDevPanel] = useState(false);
  const [devAccounts, setDevAccounts] = useState<DevAccount[]>([]);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors }
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema)
  });

  const hasServerFieldErrors = errors.email?.type === 'server' || errors.password?.type === 'server';

  const onSubmit = (data: LoginInput) => {
    adminLogin(data, {
      onError: (error) => {
        const parsed = parseApiError(error, t('auth.notify.loginError'));

        const emailError = getFieldErrorMessage(parsed.fieldErrors, 'email', 'username');
        const passwordError = getFieldErrorMessage(parsed.fieldErrors, 'password');

        if (emailError) setError('email', { type: 'server', message: emailError });
        if (passwordError) setError('password', { type: 'server', message: passwordError });
      }
    });
  };

  const quickFill = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  const devSignIn = (email: string, password: string) => {
    quickFill(email, password);
    adminLogin(
      { email, password },
      {
        onError: (error) => {
          const parsed = parseApiError(error, t('auth.notify.loginError'));
          const emailError = getFieldErrorMessage(parsed.fieldErrors, 'email', 'username');
          const passwordError = getFieldErrorMessage(parsed.fieldErrors, 'password');
          if (emailError) setError('email', { type: 'server', message: emailError });
          if (passwordError) setError('password', { type: 'server', message: passwordError });
        }
      }
    );
  };

  useEffect(() => {
    if (!IS_DEV) return;

    let mounted = true;

    import('../mockUsers')
      .then((mod) => {
        if (!mounted) return;
        const list = mod.MOCK_USERS as DevAccount[];
        const curated = PREFERRED_DEV_EMAILS.map((email) => list.find((u) => u.email === email)).filter((u): u is DevAccount => Boolean(u));
        setDevAccounts(curated.length > 0 ? curated : list.slice(0, 5));
      })
      .catch(() => {
        if (mounted) setDevAccounts([]);
      });

    return () => {
      mounted = false;
    };
  }, []);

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
            label={t('auth.adminPortal')}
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
              py: 4.5,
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
                width: 64,
                height: 64,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.18),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1.5px solid ${alpha(theme.palette.common.white, 0.25)}`,
                zIndex: 1
              })}
            >
              <AdminPanelSettingsRounded sx={{ color: 'common.white', fontSize: 30 }} />
            </Box>
            <Stack alignItems="center" sx={{ zIndex: 1 }}>
              <Typography variant="h4" sx={{ color: 'common.white', fontWeight: 700, letterSpacing: -0.5 }}>
                {t('auth.welcomeBack')}
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#fff', 0.72), mt: 0.5 }}>
                {t('auth.portalSubtitle')}
              </Typography>
            </Stack>
          </Paper>

          <Stack sx={{ p: 4 }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Collapse in={isLoginError && !hasServerFieldErrors}>
                <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                  {loginErrorMessage}
                </Alert>
              </Collapse>

              {IS_DEV && (
                <Alert severity="info" sx={{ mb: 2, borderRadius: 2, fontSize: '0.8rem' }}>
                  <strong>Chế độ dev:</strong> Mọi email/mật khẩu đều đăng nhập được. Mặc định vào <strong>Trưởng nhóm CLB</strong>. Thêm từ
                  khóa trong email để đổi role: <code>admin</code>, <code>hr</code>, <code>mod</code>, <code>club</code> / <code>clb</code>.
                </Alert>
              )}

              <Stack spacing={2.5}>
                <TextField
                  {...register('email')}
                  label={t('auth.email')}
                  type="email"
                  fullWidth
                  autoFocus
                  autoComplete="email"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }
                  }}
                />

                <TextField
                  {...register('password')}
                  label={t('auth.password')}
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  autoComplete="current-password"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword((v) => !v)}
                            edge="end"
                            size="small"
                            aria-label="toggle password visibility"
                          >
                            {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />

                <Button type="submit" variant="contained" fullWidth disabled={isLoginLoading}>
                  {isLoginLoading ? t('auth.signingIn') : t('auth.loginButton')}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Stack alignItems="center">
              <Typography variant="body2" color="text.secondary">
                {t('auth.needAccount')}{' '}
                <Link to="/auth/register">
                  <Typography
                    component="span"
                    variant="body2"
                    color="primary.main"
                    sx={{ fontWeight: 700, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                  >
                    {t('auth.registerHere')}
                  </Typography>
                </Link>
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Have an invite?{' '}
                <Link to="/auth/accept-invite">
                  <Typography
                    component="span"
                    variant="body2"
                    color="primary.main"
                    sx={{ fontWeight: 700, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                  >
                    Accept it here
                  </Typography>
                </Link>
              </Typography>
            </Stack>

            {IS_DEV && (
              <Stack sx={{ mt: 3 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  color="inherit"
                  startIcon={<BugReportOutlined fontSize="small" />}
                  endIcon={showDevPanel ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                  onClick={() => setShowDevPanel((v) => !v)}
                  sx={{ color: 'text.disabled', borderColor: 'divider', fontWeight: 500, fontSize: 12 }}
                >
                  {t('auth.devAccounts')}
                </Button>

                <Collapse in={showDevPanel}>
                  <Alert severity="warning" sx={{ mt: 1.5, py: 0.5, fontSize: 11 }}>
                    {t('auth.devWarning')}
                    <Typography component="span" display="block" sx={{ mt: 0.5, fontSize: 10 }}>
                      Chọn <strong>Trưởng nhóm CLB</strong> để vào UI quản lý CLB (mock, không cần API).
                    </Typography>
                  </Alert>
                  <Stack spacing={1} sx={{ mt: 1.5 }}>
                    {devAccounts.map((u) => (
                      <Paper
                        key={u.user.id}
                        elevation={0}
                        onClick={() => devSignIn(u.email, u.password)}
                        sx={(theme) => ({
                          p: 1.25,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: alpha(theme.palette.primary.main, 0.04)
                          }
                        })}
                      >
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar src={u.user.avatar} alt={u.user.name} sx={{ width: 32, height: 32 }} />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="caption" fontWeight={600} noWrap display="block">
                              {u.user.name}
                            </Typography>
                            <Typography variant="caption" color="text.disabled" noWrap display="block">
                              {u.email}
                            </Typography>
                          </Box>
                          <Chip
                            label={ROLE_LABEL[u.user.role] ?? u.user.role}
                            size="small"
                            color={ROLE_COLOR[u.user.role] ?? 'default'}
                            sx={{ fontWeight: 700, fontSize: 10, maxWidth: 120 }}
                          />
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                </Collapse>
              </Stack>
            )}
          </Stack>
        </Card>

        <Stack alignItems="center" sx={{ mt: 3 }}>
          <Typography variant="caption" color="text.disabled">
            {t('auth.restrictedNotice')}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
}
