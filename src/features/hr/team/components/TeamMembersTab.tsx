import { Button, Chip, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import SectionCard from 'shared/ui/components/SectionCard';
import type { ActiveMember } from '../model/types';
import { formatRole, formatStatus, statusColor } from '../model/teamHelpers';
import { useTranslation } from 'react-i18next';

interface TeamMembersTabProps {
  members: ActiveMember[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isOwner: boolean;
  isUpdatingRole: boolean;
  isDeactivating: boolean;
  isReactivating: boolean;
  onRefetch: () => void;
  onOpenRoleMenu: (event: React.MouseEvent<HTMLElement>, member: ActiveMember) => void;
  onOpenDeactivate: (member: ActiveMember) => void;
  onReactivate: (member: ActiveMember) => void;
}

export default function TeamMembersTab({
  members,
  isLoading,
  isError,
  error,
  isOwner,
  isUpdatingRole,
  isDeactivating,
  isReactivating,
  onRefetch,
  onOpenRoleMenu,
  onOpenDeactivate,
  onReactivate
}: TeamMembersTabProps) {
  const { t } = useTranslation();
  const getErrorMessage = (err: unknown) => {
    const axiosErr = err as import('axios').AxiosError<{ message?: string }>;
    return axiosErr?.response?.data?.message ?? axiosErr?.message ?? 'Không thể tải danh sách thành viên.';
  };

  return (
    <Stack spacing={2.5} sx={{ px: 1, pb: 1 }}>
      <SectionCard title={t('team.teamMembers')}>
        <Stack spacing={1.5}>
          {isLoading && <DataLoadingState message={t('team.loadingMembers')} sx={{ py: 3 }} />}

          {!isLoading && isError && (
            <DataErrorState
              message={getErrorMessage(error)}
              action={
                <Button size="small" color="inherit" onClick={onRefetch}>
                  Thử lại
                </Button>
              }
              sx={{ p: 0 }}
            />
          )}

          {!isLoading && !isError && members.length === 0 && (
            <DataEmptyState title={t('team.noMembers')} message={t('team.noMembersFound', 'Không tìm thấy thành viên nào.')} sx={{ py: 3 }} />
          )}

          {!isLoading && !isError && members.length > 0 && (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('fields.email', 'Email')}</TableCell>
                    <TableCell>{t('team.currentRole', 'Vai trò hiện tại')}</TableCell>
                    <TableCell>{t('fields.status', 'Trạng thái')}</TableCell>
                    <TableCell align="center">{t('fields.actions', 'Thao tác')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {members.map((member) => (
                    <TableRow key={member.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {member.email}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={t('team.role.' + member.role, formatRole(member.role))} color={statusColor(member.status)} />
                      </TableCell>
                      <TableCell>
                        <Chip size="small" label={t('team.status.' + member.status.trim().toLowerCase(), formatStatus(member.status))} color={statusColor(member.status)} />
                      </TableCell>
                      <TableCell align="center">
                        {isOwner && member.status === 'active' && (
                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="center">
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={(event) => onOpenRoleMenu(event, member)}
                              disabled={isUpdatingRole}
                            >
                              {t('team.changeRoleBtn', 'Đổi vai trò')}
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              variant="outlined"
                              onClick={() => onOpenDeactivate(member)}
                              disabled={isDeactivating}
                            >
                              {t('team.deactivateBtn', 'Vô hiệu hóa')}
                            </Button>
                          </Stack>
                        )}
                        {isOwner && member.status === 'inactive' && (
                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="center">
                            <Button
                              size="small"
                              color="success"
                              variant="outlined"
                              onClick={() => onReactivate(member)}
                              disabled={isReactivating}
                            >
                              {t('team.reactivateBtn', 'Kích hoạt lại')}
                            </Button>
                          </Stack>
                        )}
                        {!isOwner && (
                          <Typography variant="body2" color="text.secondary">
                            {member.status === 'inactive' ? t('team.status.inactive', 'Đã vô hiệu hóa') : t('team.noActions', 'Không có thao tác')}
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
      </SectionCard>
    </Stack>
  );
}
