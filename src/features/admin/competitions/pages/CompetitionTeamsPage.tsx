import { useState } from 'react';
import {
  Alert,
  Avatar,
  AvatarGroup,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { ArrowBack, Search, Close, CheckCircleOutline, CancelOutlined } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useCompetition, useTeams, useApproveTeam, useRejectTeam } from '../index';
import type { AdminTeam, TeamStatus } from '../model/types';

type TabStatus = TeamStatus | 'all';

const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' }
];

const statusColor = (status: TeamStatus) => {
  if (status === 'approved') return 'success' as const;
  if (status === 'rejected') return 'error' as const;
  if (status === 'disqualified') return 'warning' as const;
  return 'warning' as const;
};

const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN');

export default function CompetitionTeamsPage() {
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const { competitionId = '' } = useParams<{ competitionId: string }>();

  const { data: competition } = useCompetition(competitionId);

  const [tab, setTab] = useState<TabStatus>('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selectedTeam, setSelectedTeam] = useState<AdminTeam | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [rejectDialog, setRejectDialog] = useState<{ team: AdminTeam } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filters = { status: tab, search: search.trim() || undefined, page, pageSize };
  const { data: result, isLoading, isError } = useTeams(competitionId, filters);
  const approveMutation = useApproveTeam(competitionId);
  const rejectMutation = useRejectTeam(competitionId);

  const teams = result?.data ?? [];
  const total = result?.total ?? 0;

  const handleViewTeam = (team: AdminTeam) => {
    setSelectedTeam(team);
    setPanelOpen(true);
  };

  const handleApprove = async (team: AdminTeam) => {
    try {
      await approveMutation.mutateAsync({ teamId: team.id });
      notifySuccess(`Team "${team.name}" approved.`);
      if (selectedTeam?.id === team.id) setPanelOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to approve team.').message);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectDialog) return;
    try {
      await rejectMutation.mutateAsync({ teamId: rejectDialog.team.id, reason: rejectReason.trim() || undefined });
      notifySuccess(`Team "${rejectDialog.team.name}" rejected.`);
      setRejectDialog(null);
      if (selectedTeam?.id === rejectDialog.team.id) setPanelOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to reject team.').message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(`${base}/competitions`)} variant="text" color="inherit">
          Back to Competitions
        </Button>
      </Stack>

      <Stack>
        <Typography variant="h3" fontWeight={700}>
          Teams — {competition?.name ?? '...'}
        </Typography>
        <Typography color="text.secondary">Review and manage team registrations for this competition.</Typography>
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {STATUS_TABS.map((t) => (
            <Chip
              key={t.key}
              label={t.label}
              clickable
              color={tab === t.key ? 'primary' : 'default'}
              variant={tab === t.key ? 'filled' : 'outlined'}
              onClick={() => {
                setTab(t.key);
                setPage(0);
              }}
              sx={{ fontWeight: tab === t.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder="Search teams..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}
      {isError && <Alert severity="error">Failed to load teams.</Alert>}
      {!isLoading && teams.length === 0 && <Alert severity="info">No teams found.</Alert>}

      {!isLoading && teams.length > 0 && (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      color: 'text.secondary',
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <TableCell>Team</TableCell>
                  <TableCell>Members</TableCell>
                  <TableCell>Registered</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teams.map((team) => (
                  <TableRow key={team.id} hover sx={{ cursor: 'pointer', '& td': { py: 1.5 } }} onClick={() => handleViewTeam(team)}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {team.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <AvatarGroup
                        max={4}
                        sx={{ justifyContent: 'flex-start', '& .MuiAvatar-root': { width: 28, height: 28, fontSize: '0.75rem' } }}
                      >
                        {team.members.map((m) => (
                          <Tooltip key={m.userId} title={m.fullName}>
                            <Avatar src={m.avatarUrl ?? undefined}>{m.fullName.charAt(0)}</Avatar>
                          </Tooltip>
                        ))}
                      </AvatarGroup>
                      <Typography variant="caption" color="text.secondary">
                        {team.members.length} members
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(team.registeredAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={team.status} color={statusColor(team.status)} />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      {team.status === 'pending' && (
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Approve team">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApprove(team)}
                              disabled={approveMutation.isPending}
                            >
                              <CheckCircleOutline fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject team">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => {
                                setRejectDialog({ team });
                                setRejectReason('');
                              }}
                              disabled={rejectMutation.isPending}
                            >
                              <CancelOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      )}
                      {team.status !== 'pending' && (
                        <Button size="small" variant="outlined" onClick={() => handleViewTeam(team)}>
                          View
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component="div"
            count={total}
            page={page}
            rowsPerPage={pageSize}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </Card>
      )}

      {/* Team detail panel */}
      <Drawer
        anchor="right"
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 480 }, p: 3 } }}
      >
        {selectedTeam && (
          <Stack spacing={3}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="h6" fontWeight={700}>
                Team Details
              </Typography>
              <IconButton size="small" onClick={() => setPanelOpen(false)}>
                <Close />
              </IconButton>
            </Stack>

            <Stack spacing={1}>
              <Typography variant="subtitle1" fontWeight={700}>
                {selectedTeam.name}
              </Typography>
              <Stack direction="row" spacing={1}>
                <Chip label={selectedTeam.status} color={statusColor(selectedTeam.status)} size="small" />
                <Chip label={`Registered ${formatDate(selectedTeam.registeredAt)}`} variant="outlined" size="small" />
              </Stack>
            </Stack>

            <Divider />

            <Stack spacing={1.5}>
              <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                TEAM MEMBERS ({selectedTeam.members.length})
              </Typography>
              {selectedTeam.members.map((member) => (
                <Stack key={member.userId} direction="row" alignItems="center" spacing={1.5}>
                  <Avatar src={member.avatarUrl ?? undefined} sx={{ width: 36, height: 36 }}>
                    {member.fullName.charAt(0)}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Typography variant="body2" fontWeight={600}>
                        {member.fullName}
                      </Typography>
                      {member.isCaptain && <Chip label="Captain" size="small" color="primary" variant="outlined" />}
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {member.email}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>

            {selectedTeam.rejectReason && (
              <>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} color="text.secondary" gutterBottom>
                    REJECT REASON
                  </Typography>
                  <Typography variant="body2" color="error.main">
                    {selectedTeam.rejectReason}
                  </Typography>
                </Box>
              </>
            )}

            {selectedTeam.status === 'pending' && (
              <>
                <Box sx={{ flex: 1 }} />
                <Divider />
                <Stack direction="row" spacing={1.5}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="success"
                    onClick={() => handleApprove(selectedTeam)}
                    disabled={approveMutation.isPending}
                  >
                    Approve
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setRejectDialog({ team: selectedTeam });
                      setRejectReason('');
                    }}
                    disabled={rejectMutation.isPending}
                  >
                    Reject
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        )}
      </Drawer>

      {/* Reject dialog */}
      <Dialog open={Boolean(rejectDialog)} onClose={() => setRejectDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>Reject Team</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {rejectDialog?.team.name}
            </Typography>
            <TextField
              label="Reason (optional)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              multiline
              minRows={3}
              fullWidth
              helperText="This may be shown to the team."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmReject} disabled={rejectMutation.isPending}>
            {rejectMutation.isPending ? 'Rejecting...' : 'Confirm Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
