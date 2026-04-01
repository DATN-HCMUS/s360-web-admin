import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import MainCard from 'components/cards/MainCard';
import type { AxiosError } from 'axios';
import { notifyError, notifySuccess } from 'utils/notification';
import { useApproveMember, useCreateInvite, usePendingMembers, useRemoveMember, useRevokeInvite, useUpdateMemberRole } from '../index';
import type { CompanyInviteRole, PendingMember } from '../index';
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

export default function HrTeamPage() {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<CompanyInviteRole>('member_hr');
  const [inviteId, setInviteId] = useState('');
  const [memberId, setMemberId] = useState('');
  const [memberRole, setMemberRole] = useState<CompanyInviteRole>('member_hr');
  const [lastInvite, setLastInvite] = useState<CompanyInvite | null>(null);
  const [approvalRoles, setApprovalRoles] = useState<Record<string, CompanyInviteRole>>({});
  const [approvalPermissions, setApprovalPermissions] = useState<Record<string, string>>({});

  const { data: pendingMembers = [], isLoading: isPendingLoading } = usePendingMembers();
  const approveMemberMutation = useApproveMember();
  const createInviteMutation = useCreateInvite();
  const revokeInviteMutation = useRevokeInvite();
  const updateRoleMutation = useUpdateMemberRole();
  const removeMemberMutation = useRemoveMember();

  const handleCreateInvite = () => {
    if (!inviteEmail) {
      notifyError('Please enter an email address.');
      return;
    }
    createInviteMutation.mutate(
      { email: inviteEmail, role: inviteRole },
      {
        onSuccess: (invite) => {
          notifySuccess('Invite created.');
          setLastInvite(invite);
          setInviteEmail('');
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to create invite.'))
      }
    );
  };

  const handleRevokeInvite = () => {
    if (!inviteId) {
      notifyError('Please enter invite ID.');
      return;
    }
    revokeInviteMutation.mutate(inviteId, {
      onSuccess: () => {
        notifySuccess('Invite revoked.');
        setInviteId('');
      },
      onError: (err) => notifyError(getErrorMessage(err, 'Failed to revoke invite.'))
    });
  };

  const handleUpdateRole = () => {
    if (!memberId) {
      notifyError('Please enter member ID.');
      return;
    }
    updateRoleMutation.mutate(
      { memberId, role: memberRole },
      {
        onSuccess: () => {
          notifySuccess('Member role updated.');
          setMemberId('');
        },
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to update member role.'))
      }
    );
  };

  const resolveApprovalRole = (member: PendingMember): CompanyInviteRole =>
    approvalRoles[member.id] ?? 'member_hr';

  const handleApprovalRoleChange = (memberId: string, role: CompanyInviteRole) => {
    setApprovalRoles((prev) => ({ ...prev, [memberId]: role }));
  };

  const handleApprovalPermissionsChange = (memberId: string, value: string) => {
    setApprovalPermissions((prev) => ({ ...prev, [memberId]: value }));
  };

  const parsePermissions = (memberId: string): Record<string, unknown> | null | undefined => {
    const raw = approvalPermissions[memberId]?.trim();
    if (!raw) return undefined;
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      notifyError('Permissions must be valid JSON.');
      return null;
    }
  };

  const handleApproveMember = (member: PendingMember) => {
    const permissions = parsePermissions(member.id);
    if (permissions === null) return;
    approveMemberMutation.mutate(
      {
        memberId: member.id,
        role: resolveApprovalRole(member),
        permissions
      },
      {
        onSuccess: () => notifySuccess('Member approved.'),
        onError: (err) => notifyError(getErrorMessage(err, 'Failed to approve member.'))
      }
    );
  };

  const handleRemoveMember = () => {
    if (!memberId) {
      notifyError('Please enter member ID.');
      return;
    }
    removeMemberMutation.mutate(memberId, {
      onSuccess: () => {
        notifySuccess('Member removed.');
        setMemberId('');
      },
      onError: (err) => notifyError(getErrorMessage(err, 'Failed to remove member.'))
    });
  };

  const handleCopyToken = async () => {
    if (!lastInvite?.token) return;
    try {
      await navigator.clipboard.writeText(lastInvite.token);
      notifySuccess('Invite token copied.');
    } catch {
      notifyError('Failed to copy token.');
    }
  };

  return (
    <Stack spacing={3}>
      <Stack>
        <Typography variant="h3" fontWeight={700}>
          Team & Invites
        </Typography>
        <Typography color="text.secondary">
          Manage team access. Use member and invite IDs provided by the backend.
        </Typography>
      </Stack>

      <MainCard title="Invite a new member" content={false} sx={{ borderRadius: 3 }}>
        <Stack spacing={2} sx={{ p: 3 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              label="Email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Role"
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
          <Button variant="contained" onClick={handleCreateInvite} disabled={createInviteMutation.isPending}>
            {createInviteMutation.isPending ? 'Sending...' : 'Send invite'}
          </Button>

          {lastInvite && (
            <Alert severity="info">
              <Stack spacing={1}>
                <Typography variant="body2">
                  Invite created for <strong>{lastInvite.email}</strong>
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip label={`Role: ${lastInvite.role}`} size="small" />
                  <Chip label={`Status: ${lastInvite.status}`} size="small" />
                  <Chip label={`Expires: ${lastInvite.expiresAt ? new Date(lastInvite.expiresAt).toLocaleString() : 'N/A'}`} size="small" />
                </Stack>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Invite token
                  </Typography>
                  <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                    {lastInvite.token}
                  </Typography>
                </Box>
                <Button size="small" variant="outlined" onClick={handleCopyToken}>
                  Copy token
                </Button>
              </Stack>
            </Alert>
          )}
        </Stack>
      </MainCard>

      <MainCard title="Pending approvals" content={false} sx={{ borderRadius: 3 }}>
        <Stack spacing={2} sx={{ p: 3 }}>
          {isPendingLoading && <LinearProgress />}
          {!isPendingLoading && pendingMembers.length === 0 && (
            <Alert severity="info">No pending members right now.</Alert>
          )}
          {pendingMembers.map((member) => (
            <Stack key={member.id} spacing={1.5} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {member.email}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Member ID: {member.id}
                  </Typography>
                </Box>
                <Chip label={member.status} size="small" />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  select
                  label="Role"
                  value={resolveApprovalRole(member)}
                  onChange={(e) => handleApprovalRoleChange(member.id, e.target.value as CompanyInviteRole)}
                  fullWidth
                >
                  {roleOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Permissions (JSON)"
                  value={approvalPermissions[member.id] ?? ''}
                  onChange={(e) => handleApprovalPermissionsChange(member.id, e.target.value)}
                  fullWidth
                  placeholder='{"jobs": {"view": true, "edit": false}}'
                />
              </Stack>
              <Button
                variant="contained"
                onClick={() => handleApproveMember(member)}
                disabled={approveMemberMutation.isPending}
              >
                {approveMemberMutation.isPending ? 'Approving...' : 'Approve member'}
              </Button>
            </Stack>
          ))}
        </Stack>
      </MainCard>

      <MainCard title="Revoke invite" content={false} sx={{ borderRadius: 3 }}>
        <Stack spacing={2} sx={{ p: 3 }}>
          <TextField
            label="Invite ID"
            value={inviteId}
            onChange={(e) => setInviteId(e.target.value)}
            fullWidth
          />
          <Button variant="outlined" onClick={handleRevokeInvite} disabled={revokeInviteMutation.isPending}>
            {revokeInviteMutation.isPending ? 'Revoking...' : 'Revoke invite'}
          </Button>
        </Stack>
      </MainCard>

      <MainCard title="Manage members" content={false} sx={{ borderRadius: 3 }}>
        <Stack spacing={2} sx={{ p: 3 }}>
          <Alert severity="warning">
            Member listing is not available yet. Use member ID to update or remove.
          </Alert>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              label="Member ID"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Role"
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value as CompanyInviteRole)}
              fullWidth
            >
              {roleOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button variant="contained" onClick={handleUpdateRole} disabled={updateRoleMutation.isPending}>
              {updateRoleMutation.isPending ? 'Updating...' : 'Update role'}
            </Button>
            <Button color="error" variant="outlined" onClick={handleRemoveMember} disabled={removeMemberMutation.isPending}>
              {removeMemberMutation.isPending ? 'Removing...' : 'Remove member'}
            </Button>
          </Stack>
        </Stack>
      </MainCard>
    </Stack>
  );
}
