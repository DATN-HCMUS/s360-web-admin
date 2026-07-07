import {
  Button,
  Chip,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { PersonAddAlt1 } from '@mui/icons-material';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import SectionCard from 'shared/ui/components/SectionCard';
import type { CompanyInviteRole, TeamInviteItem } from '../model/types';
import { formatRole, formatStatus, roleOptions, statusColor } from '../model/teamHelpers';
import { useTranslation } from 'react-i18next';

interface TeamInvitesTabProps {
  inviteEmail: string;
  inviteRole: CompanyInviteRole;
  onInviteEmailChange: (v: string) => void;
  onInviteRoleChange: (v: CompanyInviteRole) => void;
  onCreateInvite: () => void;
  isCreatingInvite: boolean;
  sentInvites: TeamInviteItem[];
  isInvitesLoading: boolean;
  isInvitesError: boolean;
  invitesError: unknown;
  onRefetchInvites: () => void;
  onRevokeInvite: (id: string) => void;
  isRevokingInvite: boolean;
}

export default function TeamInvitesTab({
  inviteEmail,
  inviteRole,
  onInviteEmailChange,
  onInviteRoleChange,
  onCreateInvite,
  isCreatingInvite,
  sentInvites,
  isInvitesLoading,
  isInvitesError,
  invitesError,
  onRefetchInvites,
  onRevokeInvite,
  isRevokingInvite
}: TeamInvitesTabProps) {
  const { t } = useTranslation();
  const getErrorMessage = (err: unknown) => {
    const axiosErr = err as import('axios').AxiosError<{ message?: string }>;
    return axiosErr?.response?.data?.message ?? axiosErr?.message ?? 'Không thể tải danh sách lời mời.';
  };

  return (
    <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
      <SectionCard title={t('team.sendInvite')}>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              label={t('fields.inviteEmail')}
              value={inviteEmail}
              onChange={(e) => onInviteEmailChange(e.target.value)}
              fullWidth
              helperText={t('team.inviteHelper')}
            />
            <TextField
              select
              label={t('fields.inviteRole')}
              value={inviteRole}
              onChange={(e) => onInviteRoleChange(e.target.value as CompanyInviteRole)}
              fullWidth
            >
              {roleOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {t('team.role.' + option.value, option.label)}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
            <Button variant="contained" startIcon={<PersonAddAlt1 />} onClick={onCreateInvite} disabled={isCreatingInvite}>
              {isCreatingInvite ? t('team.sendingInvite', 'Đang gửi...') : t('team.sendInviteBtn', 'Gửi lời mời')}
            </Button>
          </Stack>
        </Stack>
      </SectionCard>

      <SectionCard title={t('team.activeInvites')}>
        <Stack spacing={1.5}>
          {isInvitesLoading && <DataLoadingState message={t('team.loadingInvites')} sx={{ py: 3 }} />}

          {!isInvitesLoading && isInvitesError && (
            <DataErrorState
              message={getErrorMessage(invitesError)}
              action={
                <Button size="small" color="inherit" onClick={onRefetchInvites}>
                  Thử lại
                </Button>
              }
              sx={{ p: 0 }}
            />
          )}

          {!isInvitesLoading && !isInvitesError && sentInvites.length === 0 && (
            <DataEmptyState title={t('team.noInvites')} sx={{ py: 3 }} />
          )}

          {!isInvitesLoading && !isInvitesError && sentInvites.length > 0 && (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('fields.email', 'Email')}</TableCell>
                    <TableCell>{t('fields.role', 'Vai trò')}</TableCell>
                    <TableCell>{t('fields.status', 'Trạng thái')}</TableCell>
                    <TableCell>{t('fields.expiresAt', 'Hết hạn')}</TableCell>
                    <TableCell align="right">{t('fields.actions', 'Thao tác')}</TableCell>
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
                      <TableCell>{t('team.role.' + invite.role, formatRole(invite.role))}</TableCell>
                      <TableCell>
                        <Chip size="small" label={t('team.status.' + invite.status.trim().toLowerCase(), formatStatus(invite.status))} color={statusColor(invite.status)} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {invite.expiresAt ? new Date(invite.expiresAt).toLocaleString() : t('team.none', 'Không có')}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          onClick={() => onRevokeInvite(invite.id)}
                          disabled={isRevokingInvite}
                        >
                          {t('team.revokeBtn', 'Thu hồi')}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </SectionCard>
    </Stack>
  );
}
