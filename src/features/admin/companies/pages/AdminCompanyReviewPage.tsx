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
import { getCompanyVerificationStatusMeta, normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';
import {
  useApproveCompany,
  usePendingCompanies,
  useRejectCompany,
  useRejectProfileUpdate,
  useRequestProfileUpdateChanges,
  useRequestResubmission
} from '../index';
import type { AdminCompanyItem } from '../model/types';

type StatusFilter = 'all' | 'pending_review' | 'requires_resubmission' | 'rejected' | 'approved';
type ContextFilter = 'all' | 'first_submission' | 'profile_update_after_approved' | 'admin_requested_resubmission';

type ReasonActionType = 'reject' | 'resubmission';
type SortOption = 'updated_desc' | 'status_priority' | 'name_asc';

const formatChangedField = (field: string): string => {
  const labelMap: Record<string, string> = {
    company_name: 'Company name',
    contact_email: 'Contact email',
    website_url: 'Website URL',
    address: 'Address',
    description: 'Description',
    job_industry_id: 'Job industry',
    employee_count: 'Company size',
    working_days: 'Working days',
    primary_domain: 'Primary domain',
    tax_code: 'Tax code',
    business_license_url: 'Business license URL'
  };

  return labelMap[field] ?? field.replace(/_/g, ' ');
};

const formatDateTime = (value?: string | null): string => {
  if (!value) return 'N/A';
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return 'N/A';
  return new Date(value).toLocaleString();
};

const getLastAdminActionAt = (company: AdminCompanyItem): string | null => company.previousAdminReviewedAt ?? company.reviewedAt ?? null;

const getCardAdminNote = (company: AdminCompanyItem): string | null => {
  const status = normalizeCompanyVerificationStatus(company.verificationStatus);
  const contextType = company.reviewContext?.type;

  if (status === 'requires_resubmission') {
    return company.reviewReason ?? company.previousAdminNote ?? null;
  }

  if (status === 'pending_review' && contextType === 'admin_requested_resubmission') {
    return company.previousAdminNote ?? null;
  }

  return null;
};

const getReviewContextMeta = (
  company: AdminCompanyItem
): { label: string; color: 'default' | 'primary' | 'info' | 'warning' | 'success' } => {
  const contextType = company.reviewContext?.type ?? 'unknown';

  if (contextType === 'first_submission') {
    return { label: 'New onboarding', color: 'primary' };
  }

  if (contextType === 'admin_requested_resubmission') {
    return { label: 'Admin resubmission', color: 'warning' };
  }

  if (contextType === 'profile_update_after_approved') {
    return { label: 'Profile update', color: 'success' };
  }

  return { label: 'Unclassified', color: 'default' };
};

const shouldShowHrUpdatedOnCard = (company: AdminCompanyItem): boolean =>
  normalizeCompanyVerificationStatus(company.verificationStatus) === 'pending_review' &&
  (company.reviewContext?.type === 'admin_requested_resubmission' || company.reviewContext?.type === 'profile_update_after_approved') &&
  company.resubmissionChangedFields.length > 0;

const shouldShowResubmissionHighlight = (company: AdminCompanyItem): boolean =>
  normalizeCompanyVerificationStatus(company.verificationStatus) === 'pending_review' &&
  (company.reviewContext?.type === 'admin_requested_resubmission' || company.reviewContext?.type === 'profile_update_after_approved') &&
  company.resubmissionChangedFields.length > 0;

const formatValueForDisplay = (value?: string | null): string => {
  const normalized = String(value ?? '').trim();
  return normalized.length > 0 ? normalized : 'N/A';
};

const extractLegalDocValue = (docs: Record<string, unknown> | null, key: string): string => {
  if (!docs) return 'N/A';
  const raw = String(docs[key] ?? '').trim();
  return raw.length > 0 ? raw : 'N/A';
};

const stripHtmlTags = (value?: string | null): string => {
  const raw = String(value ?? '');
  const normalized = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized.length > 0 ? normalized : 'N/A';
};

const normalizeHttpUrl = (value?: string | null): string | null => {
  const raw = String(value ?? '').trim();
  if (!raw) return null;

  try {
    const parsed = new URL(raw);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
};

const normalizeEmail = (value?: string | null): string | null => {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : null;
};

export default function AdminCompanyReviewPage() {
  const { data: companies = [], isLoading, isError } = usePendingCompanies();
  const approveMutation = useApproveCompany();
  const rejectMutation = useRejectCompany();
  const resubmitMutation = useRequestResubmission();
  const rejectProfileUpdateMutation = useRejectProfileUpdate();
  const requestProfileUpdateChangesMutation = useRequestProfileUpdateChanges();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [contextFilter, setContextFilter] = useState<ContextFilter>('all');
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
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isSocialLinksExpanded, setIsSocialLinksExpanded] = useState(false);
  const [expandedReviewNotes, setExpandedReviewNotes] = useState<Record<string, boolean>>({});

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const statusMatched = statusFilter === 'all' || normalizeCompanyVerificationStatus(company.verificationStatus) === statusFilter;
      const contextMatched = contextFilter === 'all' || company.reviewContext?.type === contextFilter;

      return statusMatched && contextMatched;
    });
  }, [companies, statusFilter, contextFilter]);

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

      const contextPriority: Record<string, number> = {
        first_submission: 0,
        admin_requested_resubmission: 1,
        profile_update_after_approved: 2,
        unknown: 9
      };

      return list.sort((a, b) => {
        const pa = priority[normalizeCompanyVerificationStatus(a.verificationStatus)] ?? 99;
        const pb = priority[normalizeCompanyVerificationStatus(b.verificationStatus)] ?? 99;
        if (pa !== pb) return pa - pb;

        const ca = contextPriority[a.reviewContext?.type ?? 'unknown'] ?? 99;
        const cb = contextPriority[b.reviewContext?.type ?? 'unknown'] ?? 99;
        if (ca !== cb) return ca - cb;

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
      pending: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'pending_review').length,
      requiresResubmission: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'requires_resubmission')
        .length,
      rejected: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'rejected').length,
      approved: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'approved').length
    }),
    [companies]
  );

  const contextCounts = useMemo(
    () => ({
      firstSubmission: companies.filter((c) => c.reviewContext?.type === 'first_submission').length,
      profileUpdate: companies.filter((c) => c.reviewContext?.type === 'profile_update_after_approved').length,
      adminResubmission: companies.filter((c) => c.reviewContext?.type === 'admin_requested_resubmission').length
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

  const closeDetailsDialog = () => {
    setSelectedCompany(null);
    setIsDescriptionExpanded(false);
    setIsSocialLinksExpanded(false);
    setExpandedReviewNotes({});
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
      const contextType = reasonDialog.company.reviewContext?.type ?? 'unknown';
      const isProfileUpdateContext = contextType === 'profile_update_after_approved';

      if (reasonDialog.action === 'reject') {
        if (isProfileUpdateContext) {
          await rejectProfileUpdateMutation.mutateAsync({
            companyId: reasonDialog.company.id,
            reason
          });
        } else {
          await rejectMutation.mutateAsync({
            companyId: reasonDialog.company.id,
            reason
          });
        }
        notifySuccess(isProfileUpdateContext ? 'Profile update rejected. Company remains approved.' : 'Company rejected.');
      } else {
        if (isProfileUpdateContext) {
          await requestProfileUpdateChangesMutation.mutateAsync({
            companyId: reasonDialog.company.id,
            reason
          });
        } else {
          await resubmitMutation.mutateAsync({
            companyId: reasonDialog.company.id,
            reason
          });
        }
        if (isProfileUpdateContext) {
          notifySuccess('Changes requested for profile update. Company remains approved.');
        } else {
          notifySuccess(
            normalizeCompanyVerificationStatus(reasonDialog.company.verificationStatus) === 'rejected'
              ? 'Company reopened to requires resubmission.'
              : 'Resubmission requested.'
          );
        }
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
            display: 'grid',
            gap: 1.15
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
              color={statusFilter === 'pending_review' ? getCompanyVerificationStatusMeta('pending_review').chipColor : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('pending_review')}
              clickable
              sx={{ fontWeight: statusFilter === 'pending_review' ? 700 : 500 }}
            />
            <Chip
              label={`Needs resubmission (${statusCounts.requiresResubmission})`}
              color={
                statusFilter === 'requires_resubmission' ? getCompanyVerificationStatusMeta('requires_resubmission').chipColor : 'default'
              }
              variant="outlined"
              onClick={() => setStatusFilter('requires_resubmission')}
              clickable
              sx={{ fontWeight: statusFilter === 'requires_resubmission' ? 700 : 500 }}
            />
            <Chip
              label={`Approved (${statusCounts.approved})`}
              color={statusFilter === 'approved' ? getCompanyVerificationStatusMeta('approved').chipColor : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('approved')}
              clickable
              sx={{ fontWeight: statusFilter === 'approved' ? 700 : 500 }}
            />
            <Chip
              label={`Rejected (${statusCounts.rejected})`}
              color={statusFilter === 'rejected' ? getCompanyVerificationStatusMeta('rejected').chipColor : 'default'}
              variant="outlined"
              onClick={() => setStatusFilter('rejected')}
              clickable
              sx={{ fontWeight: statusFilter === 'rejected' ? 700 : 500 }}
            />
          </Stack>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              alignItems: { xs: 'stretch', lg: 'center' },
              justifyContent: 'space-between',
              gap: 1
            }}
          >
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                label={`All contexts (${companies.length})`}
                color={contextFilter === 'all' ? 'primary' : 'default'}
                variant="outlined"
                onClick={() => setContextFilter('all')}
                clickable
                sx={{ fontWeight: contextFilter === 'all' ? 700 : 500 }}
              />
              <Chip
                label={`New onboarding (${contextCounts.firstSubmission})`}
                color={contextFilter === 'first_submission' ? 'primary' : 'default'}
                variant="outlined"
                onClick={() => setContextFilter('first_submission')}
                clickable
                sx={{ fontWeight: contextFilter === 'first_submission' ? 700 : 500 }}
              />
              <Chip
                label={`Admin resubmissions (${contextCounts.adminResubmission})`}
                color={contextFilter === 'admin_requested_resubmission' ? 'warning' : 'default'}
                variant="outlined"
                onClick={() => setContextFilter('admin_requested_resubmission')}
                clickable
                sx={{ fontWeight: contextFilter === 'admin_requested_resubmission' ? 700 : 500 }}
              />
              <Chip
                label={`Profile updates (${contextCounts.profileUpdate})`}
                color={contextFilter === 'profile_update_after_approved' ? 'success' : 'default'}
                variant="outlined"
                onClick={() => setContextFilter('profile_update_after_approved')}
                clickable
                sx={{ fontWeight: contextFilter === 'profile_update_after_approved' ? 700 : 500 }}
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
          const normalizedStatus = normalizeCompanyVerificationStatus(company.verificationStatus);
          const statusMeta = getCompanyVerificationStatusMeta(company.verificationStatus);
          const allowApprove = normalizedStatus !== 'approved';
          const allowResubmission = normalizedStatus === 'pending_review' || normalizedStatus === 'rejected';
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
                      {(() => {
                        const contextMeta = getReviewContextMeta(company);
                        return (
                          <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap alignItems="center">
                            <Chip
                              size="small"
                              label={contextMeta.label}
                              color={contextMeta.color}
                              variant="filled"
                              sx={{ fontWeight: 700 }}
                            />
                          </Stack>
                        );
                      })()}
                      <Typography variant="subtitle1" fontWeight={700} noWrap color="text.primary">
                        {company.name}
                      </Typography>
                      <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap alignItems="center">
                        <Chip
                          size="small"
                          label={statusMeta.label}
                          color={statusMeta.chipColor}
                          variant="outlined"
                          sx={{ fontWeight: 700 }}
                        />
                      </Stack>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Industry: {company.jobIndustry?.name || 'N/A'}
                      </Typography>
                      {(getCardAdminNote(company) || shouldShowHrUpdatedOnCard(company)) && (
                        <Stack spacing={0.35} sx={{ mt: 0.3 }}>
                          {getCardAdminNote(company) && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Admin note: {getCardAdminNote(company)}
                            </Typography>
                          )}
                          {shouldShowHrUpdatedOnCard(company) && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              HR updated: {company.resubmissionChangedFields.map(formatChangedField).join(', ')}
                            </Typography>
                          )}
                        </Stack>
                      )}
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
        {reviewMenu.company && normalizeCompanyVerificationStatus(reviewMenu.company.verificationStatus) !== 'approved' && (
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

        {reviewMenu.company &&
          reviewMenu.company.reviewContext?.type === 'profile_update_after_approved' &&
          normalizeCompanyVerificationStatus(reviewMenu.company.verificationStatus) !== 'approved' && (
            <MenuItem
              onClick={() => {
                if (reviewMenu.company) {
                  openReasonDialog(reviewMenu.company, 'resubmission');
                }
                closeReviewMenu();
              }}
            >
              Request changes (update)
            </MenuItem>
          )}

        {reviewMenu.company &&
          reviewMenu.company.reviewContext?.type !== 'profile_update_after_approved' &&
          (normalizeCompanyVerificationStatus(reviewMenu.company.verificationStatus) === 'pending_review' ||
            normalizeCompanyVerificationStatus(reviewMenu.company.verificationStatus) === 'rejected') && (
            <MenuItem
              onClick={() => {
                if (reviewMenu.company) {
                  openReasonDialog(reviewMenu.company, 'resubmission');
                }
                closeReviewMenu();
              }}
            >
              {normalizeCompanyVerificationStatus(reviewMenu.company.verificationStatus) === 'rejected'
                ? 'Reopen to resubmission'
                : 'Request resubmission'}
            </MenuItem>
          )}

        {reviewMenu.company &&
          reviewMenu.company.reviewContext?.type !== 'profile_update_after_approved' &&
          normalizeCompanyVerificationStatus(reviewMenu.company.verificationStatus) === 'pending_review' && (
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

        {reviewMenu.company &&
          reviewMenu.company.reviewContext?.type === 'profile_update_after_approved' &&
          normalizeCompanyVerificationStatus(reviewMenu.company.verificationStatus) === 'pending_review' && (
            <MenuItem
              sx={{ color: 'error.main' }}
              onClick={() => {
                if (reviewMenu.company) {
                  openReasonDialog(reviewMenu.company, 'reject');
                }
                closeReviewMenu();
              }}
            >
              Reject update
            </MenuItem>
          )}
      </Menu>

      <Dialog open={Boolean(reasonDialog)} onClose={closeReasonDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {(() => {
            if (!reasonDialog) return 'Review action';
            const isProfileUpdate = reasonDialog.company.reviewContext?.type === 'profile_update_after_approved';

            if (reasonDialog.action === 'reject') {
              return isProfileUpdate ? 'Reject profile update' : 'Reject company';
            }

            return isProfileUpdate ? 'Request changes for profile update' : 'Request resubmission';
          })()}
        </DialogTitle>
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
            disabled={
              rejectMutation.isPending ||
              resubmitMutation.isPending ||
              rejectProfileUpdateMutation.isPending ||
              requestProfileUpdateChangesMutation.isPending
            }
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(selectedCompany)} onClose={closeDetailsDialog} fullWidth maxWidth="sm">
        <DialogTitle>Company details</DialogTitle>
        <DialogContent>
          {selectedCompany && (
            <Stack spacing={2.9} sx={{ pt: 1, pb: 0.75 }}>
              {(() => {
                const highlightEnabled = shouldShowResubmissionHighlight(selectedCompany);
                const descriptionHtml = String(selectedCompany.description ?? '').trim();
                const descriptionText = stripHtmlTags(selectedCompany.description);
                const hasDescription = descriptionText !== 'N/A';
                const hasRichDescriptionStructure = /<(p|h[1-6]|ul|ol|li|blockquote|img|br)\b/i.test(descriptionHtml);
                const shouldTruncateDescription = hasDescription && (descriptionText.length > 280 || hasRichDescriptionStructure);
                const normalizedLogoUrl = normalizeHttpUrl(selectedCompany.logoUrl);
                const normalizedCoverUrl = normalizeHttpUrl(selectedCompany.coverUrl);
                const profileRows: Array<{ key: string; label: string; value: string }> = [
                  { key: 'company_name', label: 'Company name', value: formatValueForDisplay(selectedCompany.name) },
                  {
                    key: 'verification_status',
                    label: 'Status',
                    value: getCompanyVerificationStatusMeta(selectedCompany.verificationStatus).label
                  },
                  { key: 'job_industry_id', label: 'Industry', value: formatValueForDisplay(selectedCompany.jobIndustry?.name) },
                  { key: 'employee_count', label: 'Company size', value: formatValueForDisplay(selectedCompany.employeeCount) },
                  { key: 'working_days', label: 'Working days', value: formatValueForDisplay(selectedCompany.workingDays) },
                  { key: 'primary_domain', label: 'Primary domain', value: formatValueForDisplay(selectedCompany.primaryDomain) },
                  { key: 'contact_email', label: 'Contact email', value: formatValueForDisplay(selectedCompany.contactEmail) },
                  { key: 'contact_phone', label: 'Contact phone', value: formatValueForDisplay(selectedCompany.contactPhone) },
                  { key: 'website_url', label: 'Website', value: formatValueForDisplay(selectedCompany.websiteUrl) },
                  { key: 'address', label: 'Address', value: formatValueForDisplay(selectedCompany.address) }
                ];

                return (
                  <Stack spacing={1.15}>
                    <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                      Profile information
                    </Typography>

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ mb: 0.35 }}>
                      <Box sx={{ minWidth: { xs: '100%', sm: 160 }, maxWidth: { xs: '100%', sm: 220 } }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.45 }}>
                          Cover image
                        </Typography>
                        {normalizedCoverUrl ? (
                          <Box
                            component="a"
                            href={normalizedCoverUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              display: 'block',
                              borderRadius: 1,
                              overflow: 'hidden',
                              border: '1px solid',
                              borderColor: 'divider',
                              lineHeight: 0,
                              '&:hover': { opacity: 0.92 }
                            }}
                          >
                            <Box
                              component="img"
                              src={normalizedCoverUrl}
                              alt="Company cover"
                              sx={{ width: '100%', height: 76, objectFit: 'cover', display: 'block', bgcolor: 'grey.100' }}
                            />
                          </Box>
                        ) : (
                          <Typography variant="body2">N/A</Typography>
                        )}
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.45 }}>
                          Logo
                        </Typography>
                        {normalizedLogoUrl ? (
                          <Box
                            component="a"
                            href={normalizedLogoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              display: 'inline-flex',
                              borderRadius: 1,
                              overflow: 'hidden',
                              border: '1px solid',
                              borderColor: 'divider',
                              lineHeight: 0,
                              '&:hover': { opacity: 0.92 }
                            }}
                          >
                            <Box
                              component="img"
                              src={normalizedLogoUrl}
                              alt="Company logo"
                              sx={{ width: 72, height: 72, objectFit: 'cover', display: 'block', bgcolor: 'grey.100' }}
                            />
                          </Box>
                        ) : (
                          <Typography variant="body2">N/A</Typography>
                        )}
                      </Box>
                    </Stack>

                    {profileRows.map((row) => {
                      const isChanged = highlightEnabled && selectedCompany.resubmissionChangedFields.includes(row.key);
                      const normalizedUrl = row.key === 'website_url' ? normalizeHttpUrl(row.value) : null;
                      const normalizedEmail = row.key === 'contact_email' ? normalizeEmail(row.value) : null;
                      return (
                        <Box
                          key={row.key}
                          sx={{
                            py: 0.35,
                            px: 0.65,
                            borderRadius: 1,
                            pl: isChanged ? 1.1 : 0.65,
                            borderLeft: isChanged ? '4px solid' : 'none',
                            borderColor: isChanged ? 'warning.main' : 'transparent',
                            bgcolor: isChanged ? 'warning.lighter' : 'transparent'
                          }}
                        >
                          <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                            <strong>{row.label}:</strong>{' '}
                            {normalizedUrl ? (
                              <Typography
                                component="a"
                                href={normalizedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                variant="body2"
                                sx={{ color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' }}
                              >
                                {row.value}
                              </Typography>
                            ) : normalizedEmail ? (
                              <Typography
                                component="a"
                                href={`mailto:${normalizedEmail}`}
                                variant="body2"
                                sx={{ color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' }}
                              >
                                {normalizedEmail}
                              </Typography>
                            ) : (
                              row.value
                            )}
                          </Typography>
                        </Box>
                      );
                    })}

                    <Box
                      sx={{
                        py: 0.35,
                        px: 0.65,
                        borderRadius: 1,
                        pl: highlightEnabled && selectedCompany.resubmissionChangedFields.includes('description') ? 1.1 : 0.65,
                        borderLeft:
                          highlightEnabled && selectedCompany.resubmissionChangedFields.includes('description') ? '4px solid' : 'none',
                        borderColor:
                          highlightEnabled && selectedCompany.resubmissionChangedFields.includes('description')
                            ? 'warning.main'
                            : 'transparent',
                        bgcolor:
                          highlightEnabled && selectedCompany.resubmissionChangedFields.includes('description')
                            ? 'warning.lighter'
                            : 'transparent'
                      }}
                    >
                      <Typography variant="body2" sx={{ mb: 0.6 }}>
                        <strong>Description:</strong>
                      </Typography>

                      {!hasDescription ? (
                        <Typography variant="body2">N/A</Typography>
                      ) : (
                        <Box
                          sx={{
                            position: 'relative',
                            maxHeight: shouldTruncateDescription && !isDescriptionExpanded ? 220 : 'none',
                            overflow: shouldTruncateDescription && !isDescriptionExpanded ? 'hidden' : 'visible',
                            lineHeight: 1.8,
                            color: 'text.secondary',
                            '& p': { mb: 1.25 },
                            '& h1': { fontSize: '1.15rem', fontWeight: 700, mt: 1.5, mb: 0.75, color: 'text.primary' },
                            '& h2': { fontSize: '1.05rem', fontWeight: 700, mt: 1.25, mb: 0.65, color: 'text.primary' },
                            '& h3': { fontSize: '1rem', fontWeight: 600, mt: 1, mb: 0.5, color: 'text.primary' },
                            '& ul, & ol': { pl: 2.5, mb: 1.25 },
                            '& li': { mb: 0.25 },
                            '& a': { color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' },
                            '& img': { maxWidth: '100%', borderRadius: 1, my: 0.75, border: '1px solid', borderColor: 'divider' },
                            '& blockquote': {
                              borderLeft: '3px solid',
                              borderColor: 'primary.main',
                              pl: 1.5,
                              ml: 0,
                              fontStyle: 'italic',
                              color: 'text.disabled'
                            },
                            '&::after':
                              shouldTruncateDescription && !isDescriptionExpanded
                                ? {
                                    content: '""',
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    height: 44,
                                    background:
                                      'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.95) 80%, rgba(255,255,255,1))'
                                  }
                                : undefined
                          }}
                          dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                        />
                      )}

                      {shouldTruncateDescription && (
                        <Button size="small" sx={{ mt: 0.5, px: 0, minWidth: 0 }} onClick={() => setIsDescriptionExpanded((prev) => !prev)}>
                          {isDescriptionExpanded ? 'Show less' : 'Show more'}
                        </Button>
                      )}
                    </Box>
                  </Stack>
                );
              })()}

              <Stack spacing={1.15}>
                <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                  Legal documents
                </Typography>
                {[
                  { key: 'tax_code', label: 'Tax code' },
                  { key: 'business_license_url', label: 'Business license URL' }
                ].map((item) => {
                  const value = extractLegalDocValue(selectedCompany.legalDocs, item.key);
                  const isChanged =
                    shouldShowResubmissionHighlight(selectedCompany) && selectedCompany.resubmissionChangedFields.includes(item.key);
                  const normalizedUrl = item.key === 'business_license_url' ? normalizeHttpUrl(value) : null;

                  return (
                    <Box
                      key={item.key}
                      sx={{
                        py: 0.35,
                        px: 0.65,
                        borderRadius: 1,
                        pl: isChanged ? 1.1 : 0.65,
                        borderLeft: isChanged ? '4px solid' : 'none',
                        borderColor: isChanged ? 'warning.main' : 'transparent',
                        bgcolor: isChanged ? 'warning.lighter' : 'transparent'
                      }}
                    >
                      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                        <strong>{item.label}:</strong>{' '}
                        {normalizedUrl ? (
                          <Typography
                            component="a"
                            href={normalizedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="body2"
                            sx={{ color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' }}
                          >
                            {value}
                          </Typography>
                        ) : (
                          value
                        )}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>

              <Stack spacing={1.15}>
                <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                  Social links
                </Typography>
                {selectedCompany.socialLinks && Object.keys(selectedCompany.socialLinks).length > 0 ? (
                  (() => {
                    const socialEntries = Object.entries(selectedCompany.socialLinks);
                    const shouldCollapseSocialLinks = socialEntries.length > 3;
                    const visibleSocialEntries =
                      shouldCollapseSocialLinks && !isSocialLinksExpanded ? socialEntries.slice(0, 3) : socialEntries;

                    return (
                      <>
                        {visibleSocialEntries.map(([key, value]) => {
                          const normalizedKey = `${key}_url`;
                          const isChanged =
                            (shouldShowResubmissionHighlight(selectedCompany) &&
                              selectedCompany.resubmissionChangedFields.includes(normalizedKey)) ||
                            (shouldShowResubmissionHighlight(selectedCompany) && selectedCompany.resubmissionChangedFields.includes(key));
                          const normalizedUrl = normalizeHttpUrl(value);

                          return (
                            <Box
                              key={key}
                              sx={{
                                py: 0.35,
                                px: 0.65,
                                borderRadius: 1,
                                pl: isChanged ? 1.1 : 0.65,
                                borderLeft: isChanged ? '4px solid' : 'none',
                                borderColor: isChanged ? 'warning.main' : 'transparent',
                                bgcolor: isChanged ? 'warning.lighter' : 'transparent'
                              }}
                            >
                              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                                <strong>{formatChangedField(key)}:</strong>{' '}
                                {normalizedUrl ? (
                                  <Typography
                                    component="a"
                                    href={normalizedUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="body2"
                                    sx={{ color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' }}
                                  >
                                    {formatValueForDisplay(value)}
                                  </Typography>
                                ) : (
                                  formatValueForDisplay(value)
                                )}
                              </Typography>
                            </Box>
                          );
                        })}

                        {shouldCollapseSocialLinks && (
                          <Button
                            size="small"
                            sx={{ alignSelf: 'flex-start', px: 0, minWidth: 0 }}
                            onClick={() => setIsSocialLinksExpanded((prev) => !prev)}
                          >
                            {isSocialLinksExpanded ? 'Show fewer links' : `Show all links (${socialEntries.length})`}
                          </Button>
                        )}
                      </>
                    );
                  })()
                ) : (
                  <Typography variant="body2">N/A</Typography>
                )}
              </Stack>

              <Stack spacing={1.15}>
                <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                  Review timeline
                </Typography>
                {(() => {
                  const contextMeta = getReviewContextMeta(selectedCompany);
                  return [
                    { label: 'Review type', value: contextMeta.label },
                    {
                      label: 'Baseline before submit',
                      value: formatValueForDisplay(selectedCompany.reviewContext?.baselineStatusBeforeSubmit)
                    },
                    {
                      label: 'Submitted at',
                      value: formatDateTime(selectedCompany.reviewContext?.submittedAt ?? selectedCompany.submittedAt)
                    },
                    { label: 'Last admin action at', value: formatDateTime(getLastAdminActionAt(selectedCompany)) },
                    { label: 'Verified at', value: formatDateTime(selectedCompany.verifiedAt) }
                  ];
                })().map((item) => (
                  <Typography key={item.label} variant="body2" sx={{ wordBreak: 'break-word' }}>
                    <strong>{item.label}:</strong> {item.value}
                  </Typography>
                ))}
              </Stack>

              {(() => {
                const noteRows: Array<{ label: string; value: string | null }> = [];

                if (
                  normalizeCompanyVerificationStatus(selectedCompany.verificationStatus) === 'requires_resubmission' &&
                  selectedCompany.reviewReason
                ) {
                  noteRows.push({ label: 'Admin note', value: selectedCompany.reviewReason });
                }

                if (
                  normalizeCompanyVerificationStatus(selectedCompany.verificationStatus) === 'pending_review' &&
                  selectedCompany.reviewContext?.type === 'admin_requested_resubmission' &&
                  selectedCompany.previousAdminNote
                ) {
                  noteRows.push({ label: 'Admin note (previous request)', value: selectedCompany.previousAdminNote });
                }

                if (
                  normalizeCompanyVerificationStatus(selectedCompany.verificationStatus) === 'requires_resubmission' &&
                  selectedCompany.reviewEvidenceNote
                ) {
                  noteRows.push({ label: 'Evidence note', value: selectedCompany.reviewEvidenceNote });
                }

                if (
                  normalizeCompanyVerificationStatus(selectedCompany.verificationStatus) === 'pending_review' &&
                  selectedCompany.reviewContext?.type === 'admin_requested_resubmission' &&
                  selectedCompany.previousAdminEvidenceNote
                ) {
                  noteRows.push({ label: 'Evidence note (previous request)', value: selectedCompany.previousAdminEvidenceNote });
                }

                if (noteRows.length === 0) {
                  return null;
                }

                return (
                  <Stack spacing={1.15}>
                    <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                      Review notes
                    </Typography>
                    {noteRows.map((item) => {
                      const value = formatValueForDisplay(item.value);
                      const canCollapse = value !== 'N/A' && value.length > 220;
                      const isExpanded = expandedReviewNotes[item.label] ?? false;
                      const displayedValue = canCollapse && !isExpanded ? `${value.slice(0, 220).trim()}...` : value;

                      return (
                        <Box key={item.label}>
                          <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                            <strong>{item.label}:</strong> {displayedValue}
                          </Typography>
                          {canCollapse && (
                            <Button
                              size="small"
                              sx={{ mt: 0.45, px: 0, minWidth: 0 }}
                              onClick={() =>
                                setExpandedReviewNotes((prev) => ({
                                  ...prev,
                                  [item.label]: !prev[item.label]
                                }))
                              }
                            >
                              {isExpanded ? 'Show less' : 'Show more'}
                            </Button>
                          )}
                        </Box>
                      );
                    })}
                  </Stack>
                );
              })()}

              {normalizeCompanyVerificationStatus(selectedCompany.verificationStatus) === 'pending_review' &&
                (selectedCompany.reviewContext?.type === 'admin_requested_resubmission' ||
                  selectedCompany.reviewContext?.type === 'profile_update_after_approved') &&
                !!selectedCompany.resubmissionChangedFields?.length &&
                shouldShowResubmissionHighlight(selectedCompany) && (
                  <Typography variant="caption" color="warning.main" sx={{ display: 'block' }}>
                    * Highlighted rows were updated by HR in this submission.
                  </Typography>
                )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDetailsDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
