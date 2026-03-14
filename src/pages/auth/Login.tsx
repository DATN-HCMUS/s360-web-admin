import { useState } from 'react';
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
import { useAdminAuth } from 'hooks/useAdminAuth';
import { adminLoginSchema, type AdminLoginInput } from 'validations';
import { MOCK_USERS } from 'services/mockAuth';

const IS_DEV = import.meta.env.DEV;

const ROLE_COLOR: Record<string, 'error' | 'primary' | 'secondary' | 'warning' | 'default'> = {
  admin: 'error',
  manager: 'primary',
  hr: 'warning',
  mod: 'secondary'
};

export default function LoginPage() {
  const { t } = useTranslation();
  const { adminLogin, isLoginLoading, isLoginError, loginErrorMessage } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showDevPanel, setShowDevPanel] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema)
  });

  const onSubmit = (data: AdminLoginInput) => {
    adminLogin(data);
  };

  const quickFill = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  // Only show unique roles in dev panel (skip duplicates like manager-limited etc.)
  const devAccounts = IS_DEV ? MOCK_USERS.filter((u) => ['admin', 'hr', 'manager', 'mod', 'user'].includes(u.user.role)).slice(0, 5) : [];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        background: (theme) =>
          `radial-gradient(ellipse at 60% 0%, ${alpha(theme.palette.primary.dark, 0.14)} 0%, transparent 60%),
           radial-gradient(ellipse at 10% 100%, ${alpha(theme.palette.secondary.dark, 0.1)} 0%, transparent 55%)`,
        p: { xs: 2, md: 4 }
      }}
    >
      <Box sx={{ maxWidth: 440, width: '100%' }}>
        {/* Badge */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Chip
            icon={<AdminPanelSettingsRounded sx={{ fontSize: '1rem !important' }} />}
            label={t('auth.adminPortal')}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600, px: 1, letterSpacing: 0.5 }}
          />
        </Box>

        <Card elevation={3} sx={{ overflow: 'hidden', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          {/* ── Gradient Header ── */}
          <Box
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
            <Box sx={{ textAlign: 'center', zIndex: 1 }}>
              <Typography variant="h4" sx={{ color: 'common.white', fontWeight: 700, letterSpacing: -0.5 }}>
                {t('auth.welcomeBack')}
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#fff', 0.72), mt: 0.5 }}>
                {t('auth.portalSubtitle')}
              </Typography>
            </Box>
          </Box>

          {/* ── Form ── */}
          <Box sx={{ p: 4 }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Collapse in={isLoginError}>
                <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                  {loginErrorMessage}
                </Alert>
              </Collapse>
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

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={isLoginLoading}
                  sx={{ py: 1.4, fontWeight: 700, letterSpacing: 0.5, borderRadius: 2 }}
                >
                  {isLoginLoading ? t('auth.signingIn') : t('auth.loginButton')}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box sx={{ textAlign: 'center' }}>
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
            </Box>

            {/* ── Dev panel (DEV only) ── */}
            {IS_DEV && (
              <Box sx={{ mt: 3 }}>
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
                  </Alert>
                  <Stack spacing={1} sx={{ mt: 1.5 }}>
                    {devAccounts.map((u) => (
                      <Paper
                        key={u.user.id}
                        elevation={0}
                        onClick={() => quickFill(u.email, u.password)}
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
                            label={u.user.role.toUpperCase()}
                            size="small"
                            color={ROLE_COLOR[u.user.role] ?? 'default'}
                            sx={{ fontWeight: 700, fontSize: 10 }}
                          />
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                </Collapse>
              </Box>
            )}
          </Box>
        </Card>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Typography variant="caption" color="text.disabled">
            {t('auth.restrictedNotice')}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
