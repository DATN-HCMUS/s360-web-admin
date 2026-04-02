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
  Stack,
  TextField,
  Typography,
  Alert
} from '@mui/material';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useAddCompanyDomain,
  useApproveCompany,
  usePendingCompanies,
  useRejectCompany,
  useRequestResubmission
} from '../index';
import type { AdminCompanyItem } from '../model/types';

const formatStatus = (value?: string | null) =>
  value ? value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : 'Unknown';

const statusColor = (value?: string | null) => {
  if (value === 'APPROVED') return 'success';
  if (value === 'PENDING_REVIEW') return 'warning';
  if (value === 'REJECTED') return 'error';
  if (value === 'NEED_RESUBMISSION') return 'warning';
  return 'default';
};

export default function AdminCompanyReviewPage() {
  const { data: companies = [], isLoading, isError } = usePendingCompanies();
  const approveMutation = useApproveCompany();
  const rejectMutation = useRejectCompany();
  const resubmitMutation = useRequestResubmission();
  const addDomainMutation = useAddCompanyDomain();

  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [domains, setDomains] = useState<Record<string, string>>({});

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

    </Stack>
  );
}
