import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Add, ContentCopy, DeleteOutline, PersonAddAlt1, Refresh, ShieldOutlined } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useQuery } from '@tanstack/react-query';
import MainCard from 'components/cards/MainCard';
import type { AxiosError } from 'axios';
import apiClient from 'shared/api/client';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useActiveMembers,
  useAddInviteDomain,
  useCreateInvite,
  useInviteDomainPolicy,
  useInvites,
  useDeactivateMember,
  useReactivateMember,
  useRemoveInviteDomain,
  useRevokeInvite,
  useUpdateMemberRole
} from '../index';
import type { ActiveMember, CompanyInviteRole } from '../index';
import type { CompanyInvite } from '../model/types';

const roleOptions: Array<{ value: CompanyInviteRole; label: string }> = [
  { value: 'owner', label: 'Owner' },
  { value: 'admin_hr', label: 'Admin HR' },
  { value: 'member_hr', label: 'Member HR' }
];

const getErrorMessage = (err: unknown, fallback: string) => {
  const axiosErr = err as AxiosError<{ message?: string }>;
  return axiosErr?.response?.data?.message ?? axiosErr?.message ?? fallback;
};

const mapMemberRoleToInviteRole = (role: string): CompanyInviteRole => {
  if (role === 'owner') return 'owner';
  if (role === 'admin' || role === 'admin_hr') return 'admin_hr';
  return 'member_hr';
};

const formatRole = (role: string): string => {
  if (role === 'owner') return 'Owner';
  if (role === 'admin' || role === 'admin_hr') return 'Admin HR';
  if (role === 'member' || role === 'member_hr') return 'Member HR';
  return role;
};

const formatStatus = (status: string): string => {
  if (!status) return 'Unknown';
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

const statusColor = (status: string): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 'active' || status === 'accepted' || status === 'sent') return 'success';
  if (status === 'pending' || status === 'expired') return 'warning';
  if (status === 'revoked' || status === 'inactive') return 'error';
  return 'default';
};

type TeamTab = 'overview' | 'members' | 'invites' | 'domains';

export default function HrTeamPage() {
  const [activeTab, setActiveTab] = useState<TeamTab>('overview');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<CompanyInviteRole>('member_hr');
  const [newDomain, setNewDomain] = useState('');
  const [lastInvite, setLastInvite] = useState<CompanyInvite | null>(null);

  const [roleMenuAnchorEl, setRoleMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [roleMenuMember, setRoleMenuMember] = useState<ActiveMember | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<ActiveMember | null>(null);
  const [deactivateReason, setDeactivateReason] = useState('');
  const [reassignToMemberId, setReassignToMemberId] = useState('');

  const { data: memberContext } = useQuery({
    queryKey: ['hr-member-context', 'team-page'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/hr/members/me-role');
      return response.data?.data as { role: string; status: string };
    },
    staleTime: 1000 * 60,
    retry: false
  });

  const isOwner = memberContext?.role === 'owner';

  const { data: domainPolicy, isLoading: isPolicyLoading, refetch: refetchPolicy } = useInviteDomainPolicy(isOwner);
  const { data: activeMembers = [], isLoading: isActiveMembersLoading } = useActiveMembers();
  const { data: sentInvites = [], isLoading: isInvitesLoading } = useInvites(isOwner);

  const addDomainMutation = useAddInviteDomain();
  const removeDomainMutation = useRemoveInviteDomain();
  const createInviteMutation = useCreateInvite();
  const revokeInviteMutation = useRevokeInvite();
  const updateRoleMutation = useUpdateMemberRole();
  const deactivateMemberMutation = useDeactivateMember();
  const reactivateMemberMutation = useReactivateMember();

  const totalMembers = activeMembers.length;
  const activeMembersCount = activeMembers.filter((member) => member.status === 'active').length;
  const inactiveMembersCount = activeMembers.filter((member) => member.status === 'inactive').length;
  const isAnyLoading = isActiveMembersLoading || (isOwner && (isInvitesLoading || isPolicyLoading));

  const handleCreateInvite = () => {
    if (!inviteEmail.trim()) {
      notifyError('Please enter invite email.');
      return;
    }

    createInviteMutation.mutate(
      { email: inviteEmail.trim(), role: inviteRole },
      {
        onSuccess: (invite) => {
          setLastInvite(invite);
          setInviteEmail('');
          notifySuccess('Invite created successfully.');
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to create invite.'))
      }
    );
  };

  const handleCopyToken = async () => {
    if (!lastInvite?.token) return;
    try {
      await navigator.clipboard.writeText(lastInvite.token);
      notifySuccess('Invite token copied.');
    } catch {
      notifyError('Failed to copy invite token.');
    }
  };

  const handleCopyAcceptLink = async () => {
    if (!lastInvite?.token) return;
    const acceptLink = `${window.location.origin}/auth/accept-invite?token=${encodeURIComponent(lastInvite.token)}`;
    try {
      await navigator.clipboard.writeText(acceptLink);
      notifySuccess('Accept invite link copied.');
    } catch {
      notifyError('Failed to copy accept invite link.');
    }
  };

  const handleAddDomain = () => {
    if (!newDomain.trim()) {
      notifyError('Please enter a domain.');
      return;
    }

    addDomainMutation.mutate(
      { domain: newDomain.trim() },
      {
        onSuccess: () => {
          setNewDomain('');
          notifySuccess('Whitelist domain added.');
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to add domain.'))
      }
    );
  };

  const handleRemoveDomain = (domainId: string) => {
    removeDomainMutation.mutate(domainId, {
      onSuccess: () => notifySuccess('Whitelist domain removed.'),
      onError: (err) => notifyError(getErrorMessage(err, 'Failed to remove domain.'))
    });
  };

  const handleRevokeInvite = (inviteId: string) => {
    revokeInviteMutation.mutate(inviteId, {
      onSuccess: () => notifySuccess('Invite revoked.'),
      onError: (err) => notifyError(getErrorMessage(err, 'Failed to revoke invite.'))
    });
  };

  const handleOpenRoleMenu = (event: React.MouseEvent<HTMLElement>, member: ActiveMember) => {
    setRoleMenuAnchorEl(event.currentTarget);
    setRoleMenuMember(member);
  };

  const handleCloseRoleMenu = () => {
    if (updateRoleMutation.isPending) return;
    setRoleMenuAnchorEl(null);
    setRoleMenuMember(null);
  };

  const handleUpdateRole = (role: CompanyInviteRole) => {
    if (!roleMenuMember) return;

    updateRoleMutation.mutate(
      { memberId: roleMenuMember.id, role },
      {
        onSuccess: () => {
          notifySuccess('Member role updated.');
          handleCloseRoleMenu();
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to update member role.'))
      }
    );
  };

  const openDeactivateDialog = (member: ActiveMember) => {
    setDeactivateTarget(member);
    setDeactivateReason('');
    setReassignToMemberId('');
  };

  const closeDeactivateDialog = () => {
    if (deactivateMemberMutation.isPending) return;
    setDeactivateTarget(null);
    setDeactivateReason('');
    setReassignToMemberId('');
  };

  const handleConfirmDeactivate = () => {
    if (!deactivateTarget) return;

    deactivateMemberMutation.mutate(
      {
        memberId: deactivateTarget.id,
        reassignToMemberId: reassignToMemberId || undefined,
        reason: deactivateReason || undefined
      },
      {
        onSuccess: () => {
          notifySuccess('Member deactivated.');
          closeDeactivateDialog();
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to deactivate member.'))
      }
    );
  };

  const handleReactivateMember = (member: ActiveMember) => {
    reactivateMemberMutation.mutate(
      { memberId: member.id },
      {
        onSuccess: () => {
          notifySuccess('Member reactivated.');
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to reactivate member.'))
      }
    );
  };

  const summaryCards = useMemo(
    () => [
      { label: 'Total team members', value: totalMembers },
      { label: 'Active', value: activeMembersCount },
      { label: 'Inactive', value: inactiveMembersCount },
      ...(isOwner ? [{ label: 'Live invites', value: sentInvites.length }] : [])
    ],
    [activeMembersCount, inactiveMembersCount, isOwner, sentInvites.length, totalMembers]
  );

  const tabItems: Array<{ value: TeamTab; label: string }> = [
    { value: 'overview', label: 'Overview' },
    { value: 'members', label: 'Members' },
    ...(isOwner
      ? [
          { value: 'invites' as TeamTab, label: 'Invites' },
          { value: 'domains' as TeamTab, label: 'Domain Policy' }
        ]
      : [])
  ];

  useEffect(() => {
    if (!isOwner && (activeTab === 'invites' || activeTab === 'domains')) {
      setActiveTab('members');
    }
  }, [activeTab, isOwner]);

  return (
    <Stack spacing={3}>
      <Stack spacing={0.75}>
        <Typography variant="h3" fontWeight={700}>
          Team & Invites
        </Typography>
        <Typography color="text.secondary">
          Owner-first team management for membership lifecycle, invite controls, and domain governance.
        </Typography>
      </Stack>

      <MainCard content={false} sx={{ borderRadius: 3 }}>
        <Stack sx={{ p: 2 }} spacing={2}>
          <Tabs
            value={activeTab}
            onChange={(_, value: TeamTab) => setActiveTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              px: 1,
              '& .MuiTabs-indicator': { height: 3, borderRadius: 3 },
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                minHeight: 44,
                borderRadius: 2
              }
            }}
          >
            {tabItems.map((tab) => (
              <Tab key={tab.value} value={tab.value} label={tab.label} />
            ))}
          </Tabs>

          <Divider />

          {activeTab === 'overview' && (
            <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
              {isAnyLoading && <LinearProgress />}

              <Grid container spacing={2}>
                {summaryCards.map((card) => (
                  <Grid key={card.label} size={{ xs: 12, sm: 6, lg: 3 }}>
                    <Box
                      sx={(theme) => ({
                        p: 2,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: alpha(theme.palette.primary.main, 0.04)
                      })}
                    >
                      <Typography variant="caption" color="text.secondary">
                        {card.label}
                      </Typography>
                      <Typography variant="h3" fontWeight={700}>
                        {card.value}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Grid container spacing={2}>
                {isOwner ? (
                  <>
                    <Grid size={{ xs: 12, lg: 7 }}>
                      <MainCard title="Quick invite" sx={{ borderRadius: 2 }}>
                        <Stack spacing={2}>
                          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                            <TextField
                              label="Invite email"
                              value={inviteEmail}
                              onChange={(e) => setInviteEmail(e.target.value)}
                              fullWidth
                              helperText="Use primary domain or configured whitelist domain"
                            />
                            <TextField
                              select
                              label="Invite role"
                              value={inviteRole}
                              onChange={(e) => setInviteRole(e.target.value as CompanyInviteRole)}
                              fullWidth
                            >
                              {roleOptions.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                  {option.label}
                                </MenuItem>
                              ))}
                            </TextField>
                          </Stack>

                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
                            <Button
                              variant="contained"
                              startIcon={<PersonAddAlt1 />}
                              onClick={handleCreateInvite}
                              disabled={createInviteMutation.isPending}
                            >
                              {createInviteMutation.isPending ? 'Sending...' : 'Send invite'}
                            </Button>
                            {lastInvite && (
                              <Chip
                                size="small"
                                color="primary"
                                variant="outlined"
                                label={`Latest: ${lastInvite.email} • ${formatRole(lastInvite.role)}`}
                              />
                            )}
                          </Stack>
                        </Stack>
                      </MainCard>
                    </Grid>

                    <Grid size={{ xs: 12, lg: 5 }}>
                      <MainCard title="Access policy snapshot" sx={{ borderRadius: 2 }}>
                        <Stack spacing={1.5}>
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <ShieldOutlined color="primary" fontSize="small" />
                            <Typography variant="body2" color="text.secondary">
                              Invitation-first only. Matching domain alone cannot join tenant.
                            </Typography>
                          </Stack>
                          <Chip
                            color="primary"
                            variant="outlined"
                            label={`Primary domain: ${domainPolicy?.primaryDomain ?? 'Not configured'}`}
                            sx={{ width: 'fit-content' }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            Whitelist domains: {(domainPolicy?.whitelistDomains ?? []).length}
                          </Typography>
                          <Button variant="text" onClick={() => setActiveTab('domains')} sx={{ width: 'fit-content', px: 0 }}>
                            Go to Domain Policy
                          </Button>
                        </Stack>
                      </MainCard>
                    </Grid>
                  </>
                ) : (
                  <Grid size={{ xs: 12 }}>
                    <Alert severity="info" sx={{ borderRadius: 2 }}>
                      You have read-only team visibility. Invite and domain policy management are owner-only actions.
                    </Alert>
                  </Grid>
                )}
              </Grid>

              {isOwner && lastInvite?.token && (
                <Alert severity="warning" sx={{ borderRadius: 2 }}>
                  <Stack spacing={1.25}>
                    <Typography variant="body2" fontWeight={700}>
                      Testing mode: manual invite token
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Use this temporary token while email delivery is not configured.
                    </Typography>
                    <TextField size="small" value={lastInvite.token} InputProps={{ readOnly: true }} fullWidth />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                      <Button size="small" variant="outlined" startIcon={<ContentCopy />} onClick={handleCopyToken}>
                        Copy token
                      </Button>
                      <Button size="small" variant="outlined" startIcon={<ContentCopy />} onClick={handleCopyAcceptLink}>
                        Copy accept link
                      </Button>
                    </Stack>
                  </Stack>
                </Alert>
              )}
            </Stack>
          )}

          {activeTab === 'members' && (
            <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
              <MainCard title="Team members" sx={{ borderRadius: 2 }}>
                <Stack spacing={1.5}>
                  {isActiveMembersLoading && <LinearProgress />}
                  {!isActiveMembersLoading && activeMembers.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      No team members found.
                    </Typography>
                  )}

                  {activeMembers.length > 0 && (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Email</TableCell>
                            <TableCell>Current role</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="center">Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {activeMembers.map((member) => (
                            <TableRow key={member.id} hover>
                              <TableCell>
                                <Typography variant="body2" fontWeight={600}>
                                  {member.email}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip size="small" label={formatRole(member.role)} color={statusColor(member.status)} />
                              </TableCell>
                              <TableCell>
                                <Chip size="small" label={formatStatus(member.status)} color={statusColor(member.status)} />
                              </TableCell>
                              <TableCell align="center">
                                {isOwner && member.status === 'active' && (
                                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="center">
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      onClick={(event) => handleOpenRoleMenu(event, member)}
                                      disabled={updateRoleMutation.isPending}
                                    >
                                      Change role
                                    </Button>
                                    <Button
                                      size="small"
                                      color="error"
                                      variant="outlined"
                                      onClick={() => openDeactivateDialog(member)}
                                      disabled={deactivateMemberMutation.isPending}
                                    >
                                      Deactivate
                                    </Button>
                                  </Stack>
                                )}

                                {isOwner && member.status === 'inactive' && (
                                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="center">
                                    <Button
                                      size="small"
                                      color="success"
                                      variant="outlined"
                                      onClick={() => handleReactivateMember(member)}
                                      disabled={reactivateMemberMutation.isPending}
                                    >
                                      Reactivate
                                    </Button>
                                  </Stack>
                                )}

                                {!isOwner && (
                                  <Typography variant="body2" color="text.secondary">
                                    {member.status === 'inactive' ? 'Inactive' : 'No actions'}
                                  </Typography>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Stack>
              </MainCard>
            </Stack>
          )}

          {activeTab === 'invites' && (
            <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
              <MainCard title="Send invite" sx={{ borderRadius: 2 }}>
                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <TextField
                      label="Invite email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      fullWidth
                      helperText="Use a company domain or configured whitelist domain"
                    />
                    <TextField
                      select
                      label="Invite role"
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as CompanyInviteRole)}
                      fullWidth
                    >
                      {roleOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                    <Button
                      variant="contained"
                      startIcon={<PersonAddAlt1 />}
                      onClick={handleCreateInvite}
                      disabled={createInviteMutation.isPending}
                    >
                      {createInviteMutation.isPending ? 'Sending...' : 'Send invite'}
                    </Button>
                  </Stack>
                </Stack>
              </MainCard>

              <MainCard title="Live invites" sx={{ borderRadius: 2 }}>
                <Stack spacing={1.5}>
                  {isInvitesLoading && <LinearProgress />}
                  {!isInvitesLoading && sentInvites.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      No live invites.
                    </Typography>
                  )}

                  {sentInvites.length > 0 && (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Email</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Expires</TableCell>
                            <TableCell align="right">Action</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {sentInvites.map((invite) => (
                            <TableRow key={invite.id} hover>
                              <TableCell>
                                <Typography variant="body2" fontWeight={600}>
                                  {invite.email}
                                </Typography>
                              </TableCell>
                              <TableCell>{formatRole(invite.role)}</TableCell>
                              <TableCell>
                                <Chip size="small" label={formatStatus(invite.status)} color={statusColor(invite.status)} />
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" color="text.secondary">
                                  {invite.expiresAt ? new Date(invite.expiresAt).toLocaleString() : 'N/A'}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Button
                                  size="small"
                                  color="error"
                                  variant="outlined"
                                  onClick={() => handleRevokeInvite(invite.id)}
                                  disabled={revokeInviteMutation.isPending}
                                >
                                  Revoke
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </Stack>
              </MainCard>
            </Stack>
          )}

          {activeTab === 'domains' && (
            <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
              <MainCard title="Invite policy" sx={{ borderRadius: 2 }}>
                <Stack spacing={2}>
                  {isPolicyLoading && <LinearProgress />}

                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ xs: 'flex-start', md: 'center' }}>
                    <ShieldOutlined color="primary" fontSize="small" />
                    <Typography variant="body2" color="text.secondary">
                      Invitations are allowed only for primary domain or whitelist domains. Existing account must use current password when
                      accepting invite.
                    </Typography>
                    <Tooltip title="Refresh domain policy">
                      <IconButton size="small" onClick={() => refetchPolicy()}>
                        <Refresh fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Chip color="primary" variant="outlined" label={`Primary domain: ${domainPolicy?.primaryDomain ?? 'Not configured'}`} />
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    {(domainPolicy?.whitelistDomains ?? []).map((item) => (
                      <Chip
                        key={item.id}
                        label={item.domain}
                        onDelete={() => handleRemoveDomain(item.id)}
                        deleteIcon={<DeleteOutline />}
                        disabled={removeDomainMutation.isPending}
                        variant="outlined"
                      />
                    ))}
                    {(domainPolicy?.whitelistDomains ?? []).length === 0 && (
                      <Typography variant="body2" color="text.secondary">
                        No whitelist domain configured.
                      </Typography>
                    )}
                  </Stack>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <TextField
                      label="Add whitelist domain"
                      value={newDomain}
                      onChange={(e) => setNewDomain(e.target.value)}
                      fullWidth
                      placeholder="partner-company.com"
                      helperText="You can paste either domain (partner-company.com) or email (user@partner-company.com)"
                    />
                    <Button variant="outlined" startIcon={<Add />} onClick={handleAddDomain} disabled={addDomainMutation.isPending}>
                      Add domain
                    </Button>
                  </Stack>
                </Stack>
              </MainCard>
            </Stack>
          )}
        </Stack>
      </MainCard>

      <Alert severity="info" sx={{ borderRadius: 2 }}>
        Accept invite is done at /auth/accept-invite using invite token. Tokens are intentionally hidden from this dashboard for security
        and cleaner admin UX.
      </Alert>

      <Dialog open={Boolean(deactivateTarget)} onClose={closeDeactivateDialog} fullWidth maxWidth="sm">
        <DialogTitle>Deactivate member</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Alert severity="warning" sx={{ borderRadius: 2 }}>
              If this member owns open interviews or scholarship records, you must select a replacement member before deactivation.
            </Alert>

            <Typography variant="body2" color="text.secondary">
              Target: <strong>{deactivateTarget?.email}</strong>
            </Typography>

            <TextField
              select
              label="Reassign open records to"
              value={reassignToMemberId}
              onChange={(e) => setReassignToMemberId(e.target.value)}
              fullWidth
              helperText="Optional if no open records are owned by this member"
            >
              <MenuItem value="">No reassignment</MenuItem>
              {activeMembers
                .filter((member) => member.status === 'active' && member.id !== deactivateTarget?.id)
                .map((member) => (
                  <MenuItem key={member.id} value={member.id}>
                    {member.email} ({formatRole(member.role)})
                  </MenuItem>
                ))}
            </TextField>

            <TextField
              label="Reason (optional)"
              value={deactivateReason}
              onChange={(e) => setDeactivateReason(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeDeactivateDialog} disabled={deactivateMemberMutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleConfirmDeactivate} color="error" variant="contained" disabled={deactivateMemberMutation.isPending}>
            {deactivateMemberMutation.isPending ? 'Deactivating...' : 'Confirm deactivation'}
          </Button>
        </DialogActions>
      </Dialog>

      <Menu anchorEl={roleMenuAnchorEl} open={Boolean(roleMenuAnchorEl && roleMenuMember)} onClose={handleCloseRoleMenu}>
        {roleOptions.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === (roleMenuMember ? mapMemberRoleToInviteRole(roleMenuMember.role) : 'member_hr')}
            onClick={() => handleUpdateRole(option.value)}
            disabled={updateRoleMutation.isPending}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </Stack>
  );
}
