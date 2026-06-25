import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material';
import { Save } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useManagedClubs, useClubSettings, useUpdateClubSettings } from '../index';
import type { ClubPrivacyMode, WhoCanJoin, UpdateClubSettingsInput } from '../model/types';

export default function ClubSettingsPage({ clubId: clubIdProp }: { clubId?: string } = {}) {
  const { t } = useTranslation();
  const { clubId: clubIdParam } = useParams<{ clubId?: string }>();
  const { data: clubs = [] } = useManagedClubs();
  const activeClubId = clubIdProp || clubIdParam || clubs[0]?.id || '';

  const { data: settings, isLoading, isError } = useClubSettings(activeClubId);
  const updateMutation = useUpdateClubSettings(activeClubId);

  const [form, setForm] = useState<UpdateClubSettingsInput>({});
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        privacyMode: settings.privacyMode,
        requireAdminApproval: settings.requireAdminApproval,
        whoCanJoin: settings.whoCanJoin,
        applicationFormEnabled: settings.applicationFormEnabled,
        allowMemberPosts: settings.allowMemberPosts,
        allowMemberEvents: settings.allowMemberEvents,
        maxMembers: settings.maxMembers
      });
      setIsDirty(false);
    }
  }, [settings]);

  const updateField = <K extends keyof UpdateClubSettingsInput>(key: K, value: UpdateClubSettingsInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({ clubId: activeClubId, input: form });
      notifySuccess(t('clubManager.settings.saveSuccess'));
      setIsDirty(false);
    } catch (error) {
      notifyError(parseApiError(error, t('clubManager.settings.saveError')).message);
    }
  };

  const PRIVACY_OPTIONS: Array<{ value: ClubPrivacyMode; label: string; description: string }> = [
    {
      value: 'public',
      label: t('clubManager.settings.privacyOptions.public'),
      description: t('clubManager.settings.privacyOptions.publicDesc')
    },
    {
      value: 'private',
      label: t('clubManager.settings.privacyOptions.private'),
      description: t('clubManager.settings.privacyOptions.privateDesc')
    },
    {
      value: 'invite_only',
      label: t('clubManager.settings.privacyOptions.invite_only'),
      description: t('clubManager.settings.privacyOptions.invite_onlyDesc')
    }
  ];

  const WHO_CAN_JOIN_OPTIONS: Array<{ value: WhoCanJoin; label: string; description: string }> = [
    { value: 'anyone', label: t('clubManager.settings.whoCanJoin.anyone'), description: t('clubManager.settings.whoCanJoin.anyoneDesc') },
    {
      value: 'students_only',
      label: t('clubManager.settings.whoCanJoin.students_only'),
      description: t('clubManager.settings.whoCanJoin.students_onlyDesc')
    }
  ];

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            {t('clubManager.settings.title')}
          </Typography>
          <Typography color="text.secondary">{t('clubManager.settings.subtitle')}</Typography>
        </Box>
        <Button variant="contained" startIcon={<Save />} onClick={handleSave} disabled={!isDirty || updateMutation.isPending}>
          {updateMutation.isPending ? t('clubManager.settings.saving') : t('clubManager.settings.save')}
        </Button>
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}
      {isError && <Alert severity="error">{t('clubManager.settings.loadError')}</Alert>}

      {!isLoading && settings && (
        <Stack spacing={2.5}>
          {/* Privacy */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {t('clubManager.settings.privacyTitle')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('clubManager.settings.privacySubtitle')}
              </Typography>
              <FormControl fullWidth>
                <InputLabel>{t('clubManager.settings.visibilityLabel')}</InputLabel>
                <Select
                  label={t('clubManager.settings.visibilityLabel')}
                  value={form.privacyMode ?? settings.privacyMode}
                  onChange={(e) => updateField('privacyMode', e.target.value as ClubPrivacyMode)}
                >
                  {PRIVACY_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {o.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {o.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          {/* Membership rules */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {t('clubManager.settings.membershipTitle')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('clubManager.settings.membershipSubtitle')}
              </Typography>
              <Stack spacing={2.5}>
                <FormControl fullWidth>
                  <InputLabel>{t('clubManager.settings.whoCanJoinLabel')}</InputLabel>
                  <Select
                    label={t('clubManager.settings.whoCanJoinLabel')}
                    value={form.whoCanJoin ?? settings.whoCanJoin}
                    onChange={(e) => updateField('whoCanJoin', e.target.value as WhoCanJoin)}
                  >
                    {WHO_CAN_JOIN_OPTIONS.map((o) => (
                      <MenuItem key={o.value} value={o.value}>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {o.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {o.description}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControlLabel
                  control={
                    <Switch
                      checked={form.requireAdminApproval ?? settings.requireAdminApproval}
                      onChange={(e) => updateField('requireAdminApproval', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {t('clubManager.settings.requireApproval')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t('clubManager.settings.requireApprovalDesc')}
                      </Typography>
                    </Box>
                  }
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={form.applicationFormEnabled ?? settings.applicationFormEnabled}
                      onChange={(e) => updateField('applicationFormEnabled', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {t('clubManager.settings.applicationForm')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t('clubManager.settings.applicationFormDesc')}
                      </Typography>
                    </Box>
                  }
                />
              </Stack>
            </CardContent>
          </Card>

          {/* Member permissions */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {t('clubManager.settings.permissionsTitle')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('clubManager.settings.permissionsSubtitle')}
              </Typography>
              <Stack spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.allowMemberPosts ?? settings.allowMemberPosts}
                      onChange={(e) => updateField('allowMemberPosts', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {t('clubManager.settings.allowPosts')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t('clubManager.settings.allowPostsDesc')}
                      </Typography>
                    </Box>
                  }
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.allowMemberEvents ?? settings.allowMemberEvents}
                      onChange={(e) => updateField('allowMemberEvents', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {t('clubManager.settings.allowEvents')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t('clubManager.settings.allowEventsDesc')}
                      </Typography>
                    </Box>
                  }
                />
              </Stack>
            </CardContent>
          </Card>

          {/* Cap */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                {t('clubManager.settings.memberCapTitle')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('clubManager.settings.memberCapSubtitle')}
              </Typography>
              <TextField
                label={t('clubManager.settings.memberCapLabel')}
                type="number"
                value={form.maxMembers ?? ''}
                onChange={(e) => updateField('maxMembers', e.target.value === '' ? null : Number(e.target.value))}
                slotProps={{ htmlInput: { min: 1 } }}
                sx={{ maxWidth: 240 }}
                helperText={t('clubManager.settings.memberCapHelper')}
              />
            </CardContent>
          </Card>
        </Stack>
      )}
    </Stack>
  );
}
