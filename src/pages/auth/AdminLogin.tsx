import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Card, TextField, Typography, Stack, Divider, InputAdornment, IconButton, Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { AdminPanelSettingsRounded, EmailOutlined, LockOutlined, Visibility, VisibilityOff } from '@mui/icons-material';
import { useState } from 'react';
import { useAdminAuth } from 'hooks/useAdminAuth';
import { adminLoginSchema, type AdminLoginInput } from 'validations';
import { useTranslation } from 'hooks/useTranslation';

export default function AdminLoginPage() {
  const { adminLogin, isLoginLoading } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema)
  });

  const onSubmit = (data: AdminLoginInput) => {
    adminLogin(data);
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
              },
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: -60,
                left: -20,
                width: 200,
                height: 200,
                borderRadius: '50%',
                bgcolor: alpha(theme.palette.common.white, 0.04)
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
                {t('auth.adminLogin')}
              </Typography>
              <Typography variant="body2" sx={{ color: alpha('#fff', 0.72), mt: 0.5 }}>
                {t('auth.internalSystemSubtitle')}
              </Typography>
            </Box>
          </Box>

          {/* ── Form ── */}
          <Box sx={{ p: 4 }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={2.5}>
                <TextField
                  {...register('email')}
                  label="Email"
                  type="email"
                  fullWidth
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  autoComplete="email"
                  autoFocus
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
                  autoComplete="current-password"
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
                  sx={{
                    py: 1.4,
                    fontWeight: 700,
                    letterSpacing: 0.5,
                    borderRadius: 2,
                    mt: 0.5
                  }}
                >
                  {isLoginLoading ? t('auth.signingIn') : t('auth.loginButton')}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {t('auth.needAccount')}{' '}
                <Link to="/auth/admin/register" style={{ textDecoration: 'none', fontWeight: 600, color: 'inherit' }}>
                  <Typography
                    component="span"
                    variant="body2"
                    color="primary.main"
                    sx={{ fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
                  >
                    {t('auth.createAccount')}
                  </Typography>
                </Link>
              </Typography>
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
