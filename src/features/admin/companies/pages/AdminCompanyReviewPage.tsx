import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Alert
} from '@mui/material';
import MainCard from 'components/cards/MainCard';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useAddCompanyDomain,
  useApproveCompany,
  usePendingCompanies,
  useProvisionCompany,
  useRejectCompany,
  useRequestResubmission
} from '../index';
import type { AdminCompanyItem, AdminProvisionInput } from '../model/types';

const formatStatus = (value?: string | null) =>
  value ? value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unknown';

const statusColor = (value?: string | null) => {
  if (value === 'APPROVED') return 'success';
  if (value === 'PENDING_REVIEW') return 'warning';
  if (value === 'REJECTED') return 'error';
  if (value === 'NEED_RESUBMISSION') return 'warning';
  return 'default';
};

const defaultProvisionForm: AdminProvisionInput = {
  email: '',
  password: '',
  role: 'HR',
  fullName: '',
  companyName: '',
  jobIndustryId: '',
  reason: ''
};

export default function AdminCompanyReviewPage() {
  const { data: companies = [], isLoading, isError } = usePendingCompanies();
  const approveMutation = useApproveCompany();
  const rejectMutation = useRejectCompany();
  const resubmitMutation = useRequestResubmission();
  const addDomainMutation = useAddCompanyDomain();
  const provisionMutation = useProvisionCompany();

  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [domains, setDomains] = useState<Record<string, string>>({});
  const [provisionForm, setProvisionForm] = useState<AdminProvisionInput>(defaultProvisionForm);
  const [lastModeratorCredentials, setLastModeratorCredentials] = useState<{
    email: string;
    temporaryPassword: string;
  } | null>(null);

  const handleReasonChange = (companyId: string, value: string) => {
    setReasons((prev) => ({ ...prev, [companyId]: value }));
  };

  const handleDomainChange = (companyId: string, value: string) => {
    setDomains((prev) => ({ ...prev, [companyId]: value }));
  };

  const requireReason = (companyId: string) => {
    const reason = reasons[companyId]?.trim();
    if (!reason) {
      notifyError('Please provide a reason for this action.');
      return false;
    }
    return true;
  };

  const handleApprove = async (company: AdminCompanyItem) => {
    try {
      await approveMutation.mutateAsync({ companyId: company.id, reason: reasons[company.id]?.trim() || undefined });
      notifySuccess('Company approved.');
    } catch (error) {
      notifyError('Failed to approve company.');
    }
  };

  const handleReject = async (company: AdminCompanyItem) => {
    if (!requireReason(company.id)) return;
    try {
      await rejectMutation.mutateAsync({ companyId: company.id, reason: reasons[company.id].trim() });
      notifySuccess('Company rejected.');
    } catch (error) {
      notifyError('Failed to reject company.');
    }
  };

  const handleResubmit = async (company: AdminCompanyItem) => {
    if (!requireReason(company.id)) return;
    try {
      await resubmitMutation.mutateAsync({ companyId: company.id, reason: reasons[company.id].trim() });
      notifySuccess('Resubmission requested.');
    } catch (error) {
      notifyError('Failed to request resubmission.');
    }
  };

  const handleAddDomain = async (company: AdminCompanyItem) => {
    const domain = domains[company.id]?.trim();
    if (!domain) {
      notifyError('Please enter a domain to whitelist.');
      return;
    }
    try {
      await addDomainMutation.mutateAsync({ companyId: company.id, domain });
      notifySuccess('Domain added.');
      handleDomainChange(company.id, '');
    } catch (error) {
      notifyError('Failed to add domain.');
    }
  };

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
          temporaryPassword: provisionResult.temporaryPassword,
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
          : 'Failed to provision company.',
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
          Company Reviews
        </Typography>
        <Typography color="text.secondary">Review pending companies and manage onboarding decisions.</Typography>
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">Failed to load pending companies.</Alert>}

      {!isLoading && companies.length === 0 && <Alert severity="info">No pending companies right now.</Alert>}

      <Stack spacing={2}>
        {companies.map((company) => (
          <Card key={company.id} variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent>
              <Stack spacing={1.5}>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1.5}>
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      {company.name}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      <Chip label={formatStatus(company.verificationStatus)} color={statusColor(company.verificationStatus)} size="small" />
                      {company.primaryDomain && <Chip label={company.primaryDomain} size="small" variant="outlined" />}
                    </Stack>
                  </Box>
                  <Stack alignItems={{ xs: 'flex-start', sm: 'flex-end' }} spacing={0.5}>
                    <Typography variant="body2" color="text.secondary">
                      {company.jobIndustry?.name ?? 'No industry'}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      Updated {company.updatedAt ? new Date(company.updatedAt).toLocaleString() : 'N/A'}
                    </Typography>
                  </Stack>
                </Stack>

                <Divider />

                <Stack spacing={1}>
                  <Typography variant="body2">
                    <strong>Contact:</strong> {company.contactEmail || 'N/A'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Website:</strong> {company.websiteUrl || 'N/A'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Address:</strong> {company.address || 'N/A'}
                  </Typography>
                </Stack>

                <TextField
                  fullWidth
                  label="Reason (required for reject/resubmit)"
                  value={reasons[company.id] ?? ''}
                  onChange={(e) => handleReasonChange(company.id, e.target.value)}
                  multiline
                  rows={2}
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    label="Whitelist domain"
                    value={domains[company.id] ?? ''}
                    onChange={(e) => handleDomainChange(company.id, e.target.value)}
                    fullWidth
                  />
                  <Button
                    variant="outlined"
                    onClick={() => handleAddDomain(company)}
                    disabled={addDomainMutation.isPending}
                  >
                    Add domain
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  variant="contained"
                  onClick={() => handleApprove(company)}
                  disabled={approveMutation.isPending}
                >
                  Approve
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => handleResubmit(company)}
                  disabled={resubmitMutation.isPending}
                >
                  Request resubmission
                </Button>
                <Button
                  color="error"
                  variant="outlined"
                  onClick={() => handleReject(company)}
                  disabled={rejectMutation.isPending}
                >
                  Reject
                </Button>
              </Stack>
            </CardActions>
          </Card>
        ))}
      </Stack>

      <MainCard title="Provision company" content={false} sx={{ borderRadius: 3 }}>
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
            {provisionMutation.isPending ? 'Provisioning...' : 'Provision company'}
          </Button>
        </Stack>
      </MainCard>
    </Stack>
  );
}
