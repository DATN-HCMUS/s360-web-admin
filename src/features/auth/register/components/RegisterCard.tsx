import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Card, Divider, TextField, Typography, Stack, InputAdornment, IconButton, Paper } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { AdminPanelSettingsRounded, EmailOutlined, LockOutlined, PersonOutlined, Visibility, VisibilityOff } from '@mui/icons-material';
import { useAdminAuth } from 'features/auth';
import { registerSchema, type RegisterInput } from '../validation/registerSchema';
import { useTranslation } from 'shared/hooks';
import { getFieldErrorMessage, parseApiError } from 'shared/api/error';
import { DataErrorState } from 'shared/ui/components/DataStates';

export default function RegisterCard() {
  const { adminRegister, isRegisterLoading, isRegisterError, registerErrorMessage, resetRegisterError } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema)
  });

  const hasServerFieldErrors =
    errors.fullName?.type === 'server' ||
    errors.email?.type === 'server' ||
    errors.password?.type === 'server' ||
    errors.confirmPassword?.type === 'server';

  const onSubmit = (data: RegisterInput) => {
    adminRegister(
      { fullName: data.fullName, email: data.email, password: data.password, confirmPassword: data.confirmPassword },
      {
        onError: (error) => {
          const parsed = parseApiError(error, t('auth.notify.registerError'));
          const fullNameError = getFieldErrorMessage(parsed.fieldErrors, 'fullName', 'full_name', 'name');
          const emailError = getFieldErrorMessage(parsed.fieldErrors, 'email');
          const passwordError = getFieldErrorMessage(parsed.fieldErrors, 'password');
          const confirmPasswordError = getFieldErrorMessage(parsed.fieldErrors, 'confirmPassword', 'confirm_password');
          if (fullNameError) setError('fullName', { type: 'server', message: fullNameError });
          if (emailError) setError('email', { type: 'server', message: emailError });
          if (passwordError) setError('password', { type: 'server', message: passwordError });
          if (confirmPasswordError) setError('confirmPassword', { type: 'server', message: confirmPasswordError });
        }
      }
    );
  };

  return (
    <Card elevation={3} sx={{ overflow: 'hidden', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Paper
        square
        elevation={0}
        sx={(theme) => ({
          background: `linear-gradient(135deg, ${theme.palette.secondary.dark} 0%, ${theme.palette.primary.main} 100%)`,
          py: 4,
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
            top: -50,
            right: -50,
            width: 180,
            height: 180,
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
            backdropFilter: 'blur(8px)',
            border: `1.5px solid ${alpha(theme.palette.common.white, 0.25)}`,
            zIndex: 1
          })}
        >
          <AdminPanelSettingsRounded sx={{ color: 'common.white', fontSize: 30 }} />
        </Box>
        <Stack alignItems="center" sx={{ zIndex: 1 }}>
          <Typography variant="h4" sx={{ color: 'common.white', fontWeight: 700, letterSpacing: -0.5 }}>
            {t('auth.registerAdmin')}
          </Typography>
          <Typography variant="body2" sx={(theme) => ({ color: alpha(theme.palette.common.white, 0.72), mt: 0.5 })}>
            {t('auth.registerHeaderSubtitle')}
          </Typography>
        </Stack>
      </Paper>

      <Stack sx={{ p: 4 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          {isRegisterError && !hasServerFieldErrors && (
            <DataErrorState
              message={registerErrorMessage ?? t('auth.notify.registerError')}
              action={
                <Button color="inherit" size="small" onClick={() => resetRegisterError()}>
                  {t('common.dismiss', 'Đóng')}
                </Button>
              }
              sx={{ p: 0, mb: 2 }}
            />
          )}

          <Stack spacing={2.5}>
            <TextField
              {...register('fullName')}
              label={t('auth.fullName')}
              fullWidth
              error={!!errors.fullName}
              helperText={errors.fullName?.message}
              autoComplete="name"
              autoFocus
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                    </InputAdornment>
                  )
                }
              }}
            />

            <TextField
              {...register('email')}
              label={t('auth.email')}
              type="email"
              fullWidth
              error={!!errors.email}
              helperText={errors.email?.message}
              autoComplete="email"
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
              error={!!errors.password}
              helperText={errors.password?.message}
              autoComplete="new-password"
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

            <TextField
              {...register('confirmPassword')}
              label={t('auth.confirmPassword')}
              type={showConfirm ? 'text' : 'password'}
              fullWidth
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
              autoComplete="new-password"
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
                        onClick={() => setShowConfirm((v) => !v)}
                        edge="end"
                        size="small"
                        aria-label={t('auth.toggleConfirmPassword')}
                      >
                        {showConfirm ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />

            <Button type="submit" variant="contained" size="large" fullWidth disabled={isRegisterLoading} sx={{ mt: 0.5 }}>
              {isRegisterLoading ? t('auth.creatingAccount') : t('auth.registerButton')}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Stack alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {t('auth.alreadyHaveAccount', 'Already have an account?')}{' '}
            <Link to="/auth/login">
              <Typography
                component="span"
                variant="body2"
                color="primary.main"
                sx={{ fontWeight: 700, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                {t('auth.backToLogin', 'Back to Sign In')}
              </Typography>
            </Link>
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
}
