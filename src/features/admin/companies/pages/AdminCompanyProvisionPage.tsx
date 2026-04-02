import { useState } from 'react';
import {
  Alert,
  Button,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import MainCard from 'components/cards/MainCard';
import { notifyError, notifySuccess } from 'utils/notification';
import { useProvisionCompany } from '../index';
import type { AdminProvisionInput } from '../model/types';

const defaultProvisionForm: AdminProvisionInput = {
  email: '',
  password: '',
  role: 'HR',
  fullName: '',
  companyName: '',
  jobIndustryId: '',
  reason: ''
};

export default function AdminCompanyProvisionPage() {
  const provisionMutation = useProvisionCompany();

  const [provisionForm, setProvisionForm] = useState<AdminProvisionInput>(defaultProvisionForm);
  const [lastModeratorCredentials, setLastModeratorCredentials] = useState<{
    email: string;
    temporaryPassword: string;
  } | null>(null);

  const handleProvisionChange = (field: keyof AdminProvisionInput, value: string) => {
    setProvisionForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleProvision = async () => {
    const isModeratorProvision = provisionForm.role === 'MOD';

    if (!provisionForm.email || !provisionForm.reason) {
      notifyError('Please fill all required fields.');
      return;
    }

    if (!isModeratorProvision && (!provisionForm.password || !provisionForm.fullName || !provisionForm.companyName || !provisionForm.jobIndustryId)) {
      notifyError('Please fill all required fields for HR provisioning.');
      return;
    }

    if (isModeratorProvision && provisionForm.password && provisionForm.password.length < 8) {
      notifyError('Temporary password must be at least 8 characters.');
      return;
    }

    try {
      const provisionResult = await provisionMutation.mutateAsync({
        ...provisionForm,
        password: provisionForm.password?.trim() || undefined,
        domain: provisionForm.domain?.trim() || undefined,
        contactEmail: provisionForm.contactEmail?.trim() || undefined,
        contactPhone: provisionForm.contactPhone?.trim() || undefined,
        websiteUrl: provisionForm.websiteUrl?.trim() || undefined,
        address: provisionForm.address?.trim() || undefined,
        provinceId: provisionForm.provinceId?.trim() || undefined,
        wardId: provisionForm.wardId?.trim() || undefined,
        description: provisionForm.description?.trim() || undefined
      });

      if (provisionResult.role === 'MOD') {
        setLastModeratorCredentials({
          email: provisionResult.email,
          temporaryPassword: provisionResult.temporaryPassword
        });
        notifySuccess('Moderator provisioned successfully. Temporary password is shown below.');
      } else {
        setLastModeratorCredentials(null);
        notifySuccess('Company provisioned successfully.');
      }

      setProvisionForm(defaultProvisionForm);
    } catch (error) {
      notifyError(
        isModeratorProvision
          ? 'Failed to provision moderator.'
          : 'Failed to provision company.'
      );
    }
  };

  const handleCopyTemporaryPassword = async () => {
    if (!lastModeratorCredentials) {
      return;
    }

    try {
      await navigator.clipboard.writeText(lastModeratorCredentials.temporaryPassword);
      notifySuccess('Temporary password copied.');
    } catch {
      notifyError('Failed to copy temporary password.');
    }
  };

  return (
    <Stack spacing={3}>
      <Stack>
        <Typography variant="h3" fontWeight={700}>
          Provision Accounts
        </Typography>
        <Typography color="text.secondary">Create HR owner or moderator accounts directly.</Typography>
      </Stack>

      <MainCard title="Provision account" content={false} sx={{ borderRadius: 3 }}>
        <Stack spacing={2.5} sx={{ p: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Provision HR owner account or moderator account directly.
          </Typography>
          {lastModeratorCredentials && (
            <Alert
              severity="success"
              onClose={() => setLastModeratorCredentials(null)}
              action={(
                <Button color="inherit" size="small" onClick={handleCopyTemporaryPassword}>
                  Copy password
                </Button>
              )}
            >
              <Typography variant="body2" fontWeight={700}>
                Moderator credentials
              </Typography>
              <Typography variant="body2">Email: {lastModeratorCredentials.email}</Typography>
              <Typography variant="body2">Temporary password: {lastModeratorCredentials.temporaryPassword}</Typography>
            </Alert>
          )}
          <TextField
            select
            label="Provision role"
            value={provisionForm.role ?? 'HR'}
            onChange={(e) => handleProvisionChange('role', e.target.value as 'HR' | 'MOD')}
            sx={{ maxWidth: 260 }}
          >
            <MenuItem value="HR">HR (Company Owner)</MenuItem>
            <MenuItem value="MOD">Moderator</MenuItem>
          </TextField>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              label="Admin email"
              value={provisionForm.email}
              onChange={(e) => handleProvisionChange('email', e.target.value)}
              fullWidth
              required
            />
            <TextField
              label={provisionForm.role === 'MOD' ? 'Temporary password (optional)' : 'Temporary password'}
              type="password"
              value={provisionForm.password}
              onChange={(e) => handleProvisionChange('password', e.target.value)}
              fullWidth
              required={provisionForm.role !== 'MOD'}
            />
          </Stack>
          {provisionForm.role !== 'MOD' && (
            <>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label="Full name"
                  value={provisionForm.fullName}
                  onChange={(e) => handleProvisionChange('fullName', e.target.value)}
                  fullWidth
                  required
                />
                <TextField
                  label="Company name"
                  value={provisionForm.companyName}
                  onChange={(e) => handleProvisionChange('companyName', e.target.value)}
                  fullWidth
                  required
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label="Job industry ID"
                  value={provisionForm.jobIndustryId}
                  onChange={(e) => handleProvisionChange('jobIndustryId', e.target.value)}
                  fullWidth
                  required
                />
                <TextField
                  label="Primary domain"
                  value={provisionForm.domain ?? ''}
                  onChange={(e) => handleProvisionChange('domain', e.target.value)}
                  fullWidth
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label="Contact email"
                  value={provisionForm.contactEmail ?? ''}
                  onChange={(e) => handleProvisionChange('contactEmail', e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Contact phone"
                  value={provisionForm.contactPhone ?? ''}
                  onChange={(e) => handleProvisionChange('contactPhone', e.target.value)}
                  fullWidth
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label="Website"
                  value={provisionForm.websiteUrl ?? ''}
                  onChange={(e) => handleProvisionChange('websiteUrl', e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Address"
                  value={provisionForm.address ?? ''}
                  onChange={(e) => handleProvisionChange('address', e.target.value)}
                  fullWidth
                />
              </Stack>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField
                  label="Province ID"
                  value={provisionForm.provinceId ?? ''}
                  onChange={(e) => handleProvisionChange('provinceId', e.target.value)}
                  fullWidth
                />
                <TextField
                  label="Ward ID"
                  value={provisionForm.wardId ?? ''}
                  onChange={(e) => handleProvisionChange('wardId', e.target.value)}
                  fullWidth
                />
              </Stack>
              <TextField
                label="Description"
                value={provisionForm.description ?? ''}
                onChange={(e) => handleProvisionChange('description', e.target.value)}
                fullWidth
                multiline
                rows={3}
              />
            </>
          )}
          <TextField
            label="Provision reason"
            value={provisionForm.reason}
            onChange={(e) => handleProvisionChange('reason', e.target.value)}
            fullWidth
            required
          />
          <Button variant="contained" onClick={handleProvision} disabled={provisionMutation.isPending}>
            {provisionMutation.isPending ? 'Provisioning...' : 'Provision account'}
          </Button>
        </Stack>
      </MainCard>
    </Stack>
  );
}
