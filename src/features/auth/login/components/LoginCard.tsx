import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Card, TextField, Typography, Stack, Divider, InputAdornment, IconButton, Paper, Collapse } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { AdminPanelSettingsRounded, EmailOutlined, LockOutlined, Visibility, VisibilityOff } from '@mui/icons-material';
import { useAdminAuth } from 'features/auth';
import { loginSchema, type LoginInput } from '../validation/loginSchema';
import { getFieldErrorMessage, parseApiError } from 'shared/api/error';
import { DataErrorState } from 'shared/ui/components/DataStates';

export default function LoginCard() {
  const { t } = useTranslation();
  const { adminLogin, isLoginLoading, isLoginError, loginErrorMessage, resetLoginError } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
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

  return (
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
          <Typography variant="body2" sx={(theme) => ({ color: alpha(theme.palette.common.white, 0.72), mt: 0.5 })}>
            {t('auth.portalSubtitle')}
          </Typography>
        </Stack>
      </Paper>

      <Stack sx={{ p: 4 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Collapse in={isLoginError && !hasServerFieldErrors}>
            <DataErrorState
              message={loginErrorMessage ?? t('auth.notify.loginError')}
              action={
                <Button color="inherit" size="small" onClick={() => resetLoginError()}>
                  {t('common.dismiss', 'Đóng')}
                </Button>
              }
              sx={{ p: 0, mb: 2 }}
            />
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
                      <IconButton onClick={() => setShowPassword((v) => !v)} edge="end" size="small" aria-label={t('auth.togglePassword')}>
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
            {t('auth.hrEntryPrompt', 'Bạn là HR?')}{' '}
            <Link to="/hr/auth/register">
              <Typography
                component="span"
                variant="body2"
                color="primary.main"
                sx={{ fontWeight: 700, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                {t('auth.hrRegisterHere', 'Register HR account')}
              </Typography>
            </Link>
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
}
