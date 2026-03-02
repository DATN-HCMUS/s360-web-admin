import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Card, TextField, Typography, Stack, Divider, InputAdornment, IconButton, Alert, Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AdminPanelSettingsRounded,
  EmailOutlined,
  LockOutlined,
  PersonOutlined,
  Visibility,
  VisibilityOff,
  ArrowBackRounded
} from '@mui/icons-material';
import { useState } from 'react';
import { useAdminAuth } from 'hooks/useAdminAuth';
import { adminRegisterSchema, type AdminRegisterInput } from 'validations';
import { useTranslation } from 'hooks/useTranslation';

export default function AdminRegisterPage() {
  const { adminRegister, isRegisterLoading } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<AdminRegisterInput>({
    resolver: zodResolver(adminRegisterSchema)
  });

  const onSubmit = (data: AdminRegisterInput) => {
    adminRegister(data);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        background: (theme) =>
          `radial-gradient(ellipse at 80% 0%, ${alpha(theme.palette.secondary.dark, 0.12)} 0%, transparent 55%),
           radial-gradient(ellipse at 0% 90%, ${alpha(theme.palette.primary.dark, 0.1)} 0%, transparent 50%)`,
        p: { xs: 2, md: 4 }
      }}
    >
      <Box sx={{ maxWidth: 480, width: '100%' }}>
        {/* Badge */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Chip
            icon={<AdminPanelSettingsRounded sx={{ fontSize: '1rem !important' }} />}
            label="Admin Portal"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600, px: 1, letterSpacing: 0.5 }}
          />
        </Box>

        <Card
          elevation={3}
          sx={{
            overflow: 'hidden',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider'
          }}
        >
          {/* ── Gradient Header ── */}
          <Box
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
            <Box sx={{ textAlign: 'center', zIndex: 1 }}>
              <Typography variant="h4" sx={{ color: 'common.white', fontWeight: 700, letterSpacing: -0.5 }}>
                {t('auth.registerAdmin')}
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#fff', 0.72), mt: 0.5 }}>
                {t('auth.registerHeaderSubtitle')}
              </Typography>
            </Box>
          </Box>

          {/* ── Form ── */}
          <Box sx={{ p: 4 }}>
            <Alert severity="info" sx={{ mb: 3, py: 0.75 }}>
              {t('auth.defaultRoleNoticePrefix')} <strong>HR</strong>. {t('auth.defaultRoleNoticeSuffix')}
            </Alert>

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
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
                  label="Email"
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
                            aria-label="toggle confirm password visibility"
                          >
                            {showConfirm ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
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
                  disabled={isRegisterLoading}
                  sx={{
                    py: 1.4,
                    fontWeight: 700,
                    letterSpacing: 0.5,
                    borderRadius: 2,
                    mt: 0.5
                  }}
                >
                  {isRegisterLoading ? t('auth.creatingAccount') : t('auth.registerButton')}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box sx={{ textAlign: 'center' }}>
              <Link to="/auth/login" style={{ textDecoration: 'none' }}>
                <Button startIcon={<ArrowBackRounded />} variant="text" size="small" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                  {t('auth.backToLogin')}
                </Button>
              </Link>
            </Box>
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
