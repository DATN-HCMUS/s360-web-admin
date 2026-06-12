import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, IconButton, InputAdornment, Paper, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { AdminPanelSettingsRounded, LockOutlined, Visibility, VisibilityOff } from '@mui/icons-material';
import { useMutation } from '@tanstack/react-query';
import { authApi } from 'features/auth';
import { parseApiError } from 'shared/api/error';
import { DataErrorState } from 'shared/ui/components/DataStates';
import { notifyError, notifySuccess } from 'utils/notification';
import AuthWorkspaceShell from 'features/auth/components/AuthWorkspaceShell';
import { useTranslation } from 'react-i18next';

export default function AcceptInvitePage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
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
    onSuccess: () => {
      notifySuccess(t('invite.accept.acceptedSuccess'));
      navigate('/auth/login');
    },
    onError: (error) => {
      const parsed = parseApiError(error, t('invite.accept.failedToAccept'));
      notifyError(parsed.message);
    }
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) {
      notifyError(t('invite.accept.tokenRequired'));
      return;
    }
    if (!password || password.length < 8) {
      notifyError(t('invite.accept.passwordMinLength'));
      return;
    }
    if (password !== confirmPassword) {
      notifyError(t('invite.accept.passwordMismatch'));
      return;
    }
    acceptMutation.mutate();
  };

  return (
    <AuthWorkspaceShell
      badgeLabel={t('invite.badge')}
      title={t('invite.title')}
      subtitle={t('invite.subtitle')}
    >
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
                {t('invite.accept.completeTitle')}
              </Typography>
              <Typography variant="body2" sx={(theme) => ({ color: alpha(theme.palette.common.white, 0.72), mt: 0.5 })}>
                {t('invite.accept.completeSubtitle')}
              </Typography>
            </Stack>
          </Paper>

          <Stack sx={{ p: 4 }}>
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField label={t('common.inviteToken')} value={token} onChange={(e) => setToken(e.target.value)} fullWidth required />
                <TextField
                  label={t('auth.password')}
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
                          <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end" size="small" aria-label={t('auth.togglePassword')}>
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />
                <TextField
                  label={t('common.confirmPassword')}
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
                          <IconButton onClick={() => setShowConfirm((prev) => !prev)} edge="end" size="small" aria-label={t('auth.toggleConfirmPassword')}>
                            {showConfirm ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />

                <Button type="submit" variant="contained" fullWidth disabled={acceptMutation.isPending}>
                  {acceptMutation.isPending ? t('common.accepting') : t('common.acceptInvite')}
                </Button>

                {acceptMutation.isError && (
                  <DataErrorState
                    message={parseApiError(acceptMutation.error, t('invite.accept.failedToAccept')).message}
                    action={
                      <Button color="inherit" size="small" onClick={() => acceptMutation.reset()}>
                        {t('common.dismiss')}
                      </Button>
                    }
                    sx={{ p: 0 }}
                  />
                )}

                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  {t('invite.accept.infoAlert')}
                  <Link to="/auth/login">{t('invite.accept.signIn')}</Link>
                </Alert>
              </Stack>
            </Box>
          </Stack>
      </Card>
    </AuthWorkspaceShell>
  );
}