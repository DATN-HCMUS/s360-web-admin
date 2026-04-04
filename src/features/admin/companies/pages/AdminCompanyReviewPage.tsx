import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { InfoOutlined, MoreHoriz } from '@mui/icons-material';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useApproveCompany, usePendingCompanies, useRejectCompany, useRequestResubmission } from '../index';
import type { AdminCompanyItem } from '../model/types';

type StatusFilter = 'all' | 'pending_review' | 'requires_resubmission' | 'rejected' | 'approved';

type ReasonActionType = 'reject' | 'resubmission';
type SortOption = 'updated_desc' | 'status_priority' | 'name_asc';

const formatStatus = (value?: string | null) =>
  value
    ? value
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Unknown';

const normalizeStatus = (value?: string | null) => value?.toLowerCase() ?? '';

const getStatusMeta = (
  status?: string | null
): {
  color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  label: string;
} => {
  const normalized = normalizeStatus(status);

  if (normalized === 'approved') {
    return {
      color: 'success',
      label: 'Approved'
    };
  }

  if (normalized === 'pending_review') {
    return {
      color: 'info',
      label: 'Pending Review'
    };
  }

  if (normalized === 'requires_resubmission') {
    return {
      color: 'warning',
      label: 'Needs Resubmission'
    };
  }

  if (normalized === 'rejected') {
    return {
      color: 'error',
      label: 'Rejected'
    };
  }

  return {
    color: 'default',
    label: 'Unknown'
  };
};
export default function AdminCompanyReviewPage() {
  const { data: companies = [], isLoading, isError } = usePendingCompanies();
  const approveMutation = useApproveCompany();
  const rejectMutation = useRejectCompany();
  const resubmitMutation = useRequestResubmission();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedCompany, setSelectedCompany] = useState<AdminCompanyItem | null>(null);
  const [reasonDialog, setReasonDialog] = useState<{
    company: AdminCompanyItem;
    action: ReasonActionType;
  } | null>(null);
  const [reasonInput, setReasonInput] = useState('');
  const [reviewMenu, setReviewMenu] = useState<{
    anchorEl: HTMLElement | null;
    company: AdminCompanyItem | null;
  }>({ anchorEl: null, company: null });
  const [sortBy, setSortBy] = useState<SortOption>('updated_desc');

  const filteredCompanies = useMemo(() => {
    if (statusFilter === 'all') return companies;
    return companies.filter((company) => normalizeStatus(company.verificationStatus) === statusFilter);
  }, [companies, statusFilter]);

  const sortedCompanies = useMemo(() => {
    const list = [...filteredCompanies];

    if (sortBy === 'name_asc') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortBy === 'status_priority') {
      const priority: Record<string, number> = {
        pending_review: 0,
        requires_resubmission: 1,
        rejected: 2,
        approved: 3
      };

      return list.sort((a, b) => {
        const pa = priority[normalizeStatus(a.verificationStatus)] ?? 99;
        const pb = priority[normalizeStatus(b.verificationStatus)] ?? 99;
        if (pa !== pb) return pa - pb;

        const da = new Date(a.updatedAt || 0).getTime();
        const db = new Date(b.updatedAt || 0).getTime();
        return db - da;
      });
    }

    return list.sort((a, b) => {
      const da = new Date(a.updatedAt || 0).getTime();
      const db = new Date(b.updatedAt || 0).getTime();
      return db - da;
    });
  }, [filteredCompanies, sortBy]);

  const statusCounts = useMemo(
    () => ({
      pending: companies.filter((c) => normalizeStatus(c.verificationStatus) === 'pending_review').length,
      requiresResubmission: companies.filter((c) => normalizeStatus(c.verificationStatus) === 'requires_resubmission').length,
      rejected: companies.filter((c) => normalizeStatus(c.verificationStatus) === 'rejected').length,
      approved: companies.filter((c) => normalizeStatus(c.verificationStatus) === 'approved').length
    }),
    [companies]
  );

  const openReasonDialog = (company: AdminCompanyItem, action: ReasonActionType) => {
    setReasonDialog({ company, action });
    setReasonInput('');
  };

  const closeReasonDialog = () => {
    setReasonDialog(null);
    setReasonInput('');
  };

  const openReviewMenu = (event: React.MouseEvent<HTMLElement>, company: AdminCompanyItem) => {
    setReviewMenu({ anchorEl: event.currentTarget, company });
  };

  const closeReviewMenu = () => {
    setReviewMenu({ anchorEl: null, company: null });
  };

  const handleApprove = async (company: AdminCompanyItem) => {
    try {
      await approveMutation.mutateAsync({
        companyId: company.id
      });
      notifySuccess('Company approved.');
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to approve company.').message);
    }
  };

  const handleConfirmReasonAction = async () => {
    if (!reasonDialog) return;

    const reason = reasonInput.trim();
    if (reason.length < 5) {
      notifyError('Reason must be at least 5 characters.');
      return;
    }

    try {
      if (reasonDialog.action === 'reject') {
        await rejectMutation.mutateAsync({
          companyId: reasonDialog.company.id,
          reason
        });
        notifySuccess('Company rejected.');
      } else {
        await resubmitMutation.mutateAsync({
          companyId: reasonDialog.company.id,
          reason
        });
        notifySuccess(
          normalizeStatus(reasonDialog.company.verificationStatus) === 'rejected'
            ? 'Company reopened to requires resubmission.'
            : 'Resubmission requested.'
        );
      }
      closeReasonDialog();
    } catch (error) {
      notifyError(
        parseApiError(error, reasonDialog.action === 'reject' ? 'Failed to reject company.' : 'Failed to request resubmission.').message
      );
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack>
        <Typography variant="h3" fontWeight={700}>
          Company Reviews
        </Typography>
        <Typography color="text.secondary">Review onboarding decisions with a clean moderation queue.</Typography>

        <Box
          sx={{
            mt: 1.5,
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', lg: 'center' },
            gap: 1.25
          }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label={`All (${companies.length})`}
              color={statusFilter === 'all' ? 'primary' : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('all')}
              clickable
              sx={{ fontWeight: statusFilter === 'all' ? 700 : 500 }}
            />
            <Chip
              label={`Pending (${statusCounts.pending})`}
              color={statusFilter === 'pending_review' ? 'info' : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('pending_review')}
              clickable
              sx={{ fontWeight: statusFilter === 'pending_review' ? 700 : 500 }}
            />
            <Chip
              label={`Needs resubmission (${statusCounts.requiresResubmission})`}
              color={statusFilter === 'requires_resubmission' ? 'warning' : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('requires_resubmission')}
              clickable
              sx={{ fontWeight: statusFilter === 'requires_resubmission' ? 700 : 500 }}
            />
            <Chip
              label={`Rejected (${statusCounts.rejected})`}
              color={statusFilter === 'rejected' ? 'error' : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('rejected')}
              clickable
              sx={{ fontWeight: statusFilter === 'rejected' ? 700 : 500 }}
            />
            <Chip
              label={`Approved (${statusCounts.approved})`}
              color={statusFilter === 'approved' ? 'success' : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('approved')}
              clickable
              sx={{ fontWeight: statusFilter === 'approved' ? 700 : 500 }}
            />
          </Stack>

          <FormControl size="small" sx={{ minWidth: 190, alignSelf: { xs: 'flex-end', lg: 'auto' } }}>
            <InputLabel id="company-review-sort-label">Sort by</InputLabel>
            <Select
              labelId="company-review-sort-label"
              label="Sort by"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
            >
              <MenuItem value="updated_desc">Recently updated</MenuItem>
              <MenuItem value="status_priority">Status priority</MenuItem>
              <MenuItem value="name_asc">Company name (A-Z)</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">Failed to load company review queue.</Alert>}

      {!isLoading && filteredCompanies.length === 0 && <Alert severity="info">No companies in this filter.</Alert>}

      <Stack spacing={1.5}>
        {sortedCompanies.map((company) => {
          const normalizedStatus = normalizeStatus(company.verificationStatus);
          const statusMeta = getStatusMeta(company.verificationStatus);
          const allowApprove = normalizedStatus !== 'approved';
          const allowResubmission = normalizedStatus !== 'approved';
          const allowReject = normalizedStatus === 'pending_review';

          return (
            <Card
              key={company.id}
              variant="outlined"
              sx={{
                borderRadius: 2,
                borderColor: 'divider',
                bgcolor: 'background.paper'
              }}
            >
              <CardContent sx={{ pt: 1.95, pb: 1.35, px: 2.5 }}>
                <Stack spacing={0.9}>
                  <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    alignItems={{ xs: 'flex-start', md: 'center' }}
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Stack spacing={0.6} sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" fontWeight={700} noWrap color="text.primary">
                        {company.name}
                      </Typography>
                      <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap alignItems="center">
                        <Chip size="small" label={statusMeta.label} color={statusMeta.color} variant="outlined" sx={{ fontWeight: 700 }} />
                        <Typography variant="caption" color="text.secondary">
                          {company.jobIndustry?.name || 'No industry'}
                        </Typography>
                      </Stack>
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={0.6}
                      flexWrap="wrap"
                      useFlexGap
                      justifyContent={{ xs: 'flex-start', md: 'flex-end' }}
                      sx={{ width: { xs: '100%', md: 'auto' } }}
                    >
                      <Tooltip title="Details">
                        <IconButton
                          size="small"
                          onClick={() => setSelectedCompany(company)}
                          sx={{
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1.5,
                            width: 30,
                            height: 30
                          }}
                        >
                          <InfoOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {(allowApprove || allowResubmission || allowReject) && (
                        <Tooltip title="Review actions">
                          <IconButton
                            size="small"
                            onClick={(event) => openReviewMenu(event, company)}
                            sx={{
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 1.5,
                              width: 30,
                              height: 30
                            }}
                          >
                            <MoreHoriz fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      <Menu
        anchorEl={reviewMenu.anchorEl}
        open={Boolean(reviewMenu.anchorEl && reviewMenu.company)}
        onClose={closeReviewMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {reviewMenu.company && normalizeStatus(reviewMenu.company.verificationStatus) !== 'approved' && (
          <MenuItem
            onClick={() => {
              if (reviewMenu.company) {
                void handleApprove(reviewMenu.company);
              }
              closeReviewMenu();
            }}
          >
            Approve
          </MenuItem>
        )}

        {reviewMenu.company && normalizeStatus(reviewMenu.company.verificationStatus) !== 'approved' && (
          <MenuItem
            onClick={() => {
              if (reviewMenu.company) {
                openReasonDialog(reviewMenu.company, 'resubmission');
              }
              closeReviewMenu();
            }}
          >
            {normalizeStatus(reviewMenu.company.verificationStatus) === 'rejected' ? 'Reopen to resubmission' : 'Request resubmission'}
          </MenuItem>
        )}

        {reviewMenu.company && normalizeStatus(reviewMenu.company.verificationStatus) === 'pending_review' && (
          <MenuItem
            sx={{ color: 'error.main' }}
            onClick={() => {
              if (reviewMenu.company) {
                openReasonDialog(reviewMenu.company, 'reject');
              }
              closeReviewMenu();
            }}
          >
            Reject
          </MenuItem>
        )}
      </Menu>

      <Dialog open={Boolean(reasonDialog)} onClose={closeReasonDialog} fullWidth maxWidth="sm">
        <DialogTitle>{reasonDialog?.action === 'reject' ? 'Reject company' : 'Request resubmission'}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.25} sx={{ pt: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              {reasonDialog?.company.name}
            </Typography>
            <TextField
              label="Reason"
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              multiline
              minRows={3}
              required
              helperText="Minimum 5 characters. This note will be shown to HR."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeReasonDialog}>Cancel</Button>
          <Button
            variant="contained"
            color={reasonDialog?.action === 'reject' ? 'error' : 'primary'}
            onClick={handleConfirmReasonAction}
            disabled={rejectMutation.isPending || resubmitMutation.isPending}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(selectedCompany)} onClose={() => setSelectedCompany(null)} fullWidth maxWidth="sm">
        <DialogTitle>Company details</DialogTitle>
        <DialogContent>
          {selectedCompany && (
            <Stack spacing={1.25} sx={{ pt: 0.5 }}>
              <Typography variant="body2">
                <strong>Name:</strong> {selectedCompany.name}
              </Typography>
              <Typography variant="body2">
                <strong>Status:</strong> {formatStatus(selectedCompany.verificationStatus)}
              </Typography>
              <Typography variant="body2">
                <strong>Primary domain:</strong> {selectedCompany.primaryDomain || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Industry:</strong> {selectedCompany.jobIndustry?.name || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Company size:</strong> {selectedCompany.employeeCount || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Contact email:</strong> {selectedCompany.contactEmail || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Website:</strong> {selectedCompany.websiteUrl || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Address:</strong> {selectedCompany.address || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Reviewed at:</strong> {selectedCompany.reviewedAt ? new Date(selectedCompany.reviewedAt).toLocaleString() : 'N/A'}
              </Typography>
              {selectedCompany.reviewReason && (
                <Typography variant="body2">
                  <strong>Latest review reason:</strong> {selectedCompany.reviewReason}
                </Typography>
              )}
              {selectedCompany.reviewEvidenceNote && (
                <Typography variant="body2">
                  <strong>Evidence note:</strong> {selectedCompany.reviewEvidenceNote}
                </Typography>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedCompany(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
