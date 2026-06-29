import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { Add, Search, MoreVert, Edit, Delete, People } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { adminClubApi } from 'features/admin/clubs/api/adminClubApi';
import { useCompetitions, useDeleteCompetition } from '../index';
import type { AdminCompetition, CompetitionStatus } from '../model/types';

type TabStatus = CompetitionStatus | 'all';

const statusColor = (status: CompetitionStatus) => {
  if (status === 'registration') return 'primary' as const;
  if (status === 'ongoing') return 'success' as const;
  if (status === 'completed') return 'default' as const;
  if (status === 'cancelled') return 'error' as const;
  return 'warning' as const;
};

const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

function ActionMenu({
  onEdit,
  onTeams,
  onDelete
}: {
  competition: AdminCompetition;
  onEdit: () => void;
  onTeams: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  return (
    <>
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          setAnchor(e.currentTarget);
        }}
      >
        <MoreVert fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            onEdit();
          }}
        >
          <Edit fontSize="small" sx={{ mr: 1 }} /> {t('competitions.actions.edit')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            onTeams();
          }}
        >
          <People fontSize="small" sx={{ mr: 1 }} /> {t('competitions.actions.manageTeams')}
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            onDelete();
          }}
          sx={{ color: 'error.main' }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} /> {t('competitions.actions.delete')}
        </MenuItem>
      </Menu>
    </>
  );
}

export default function CompetitionsPage({ clubId, managedOnly }: { clubId?: string; managedOnly?: boolean } = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const [tab, setTab] = useState<TabStatus>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<AdminCompetition | null>(null);
  // selected club filter when managedOnly=true; null = all managed clubs
  const [selectedManagedClub, setSelectedManagedClub] = useState<string | null>(null);

  const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
    { key: 'registration', label: t('competitions.tabs.registration') },
    { key: 'ongoing', label: t('competitions.tabs.ongoing') },
    { key: 'completed', label: t('competitions.tabs.completed') },
    { key: 'draft', label: t('competitions.tabs.draft') },
    { key: 'all', label: t('competitions.tabs.all') }
  ];

  // Managed-only mode: fetch clubs first so user can pick one
  const managedClubsQuery = useQuery({
    queryKey: ['clubs', 'managed'],
    queryFn: () => adminClubApi.listManagedClubs(),
    enabled: !!managedOnly,
    staleTime: 60_000
  });
  const managedClubs = managedClubsQuery.data ?? [];

  // Resolve effective clubId: explicit prop > selected chip > first managed club (fallback)
  const effectiveClubId = clubId ?? selectedManagedClub ?? managedClubs[0]?.id ?? undefined;

  // Single API call — server-side pagination & filters
  const filters = { status: tab, search: search.trim() || undefined, page, pageSize, ...(effectiveClubId && { clubId: effectiveClubId }) };
  const { data: result, isLoading: isLoadingCompetitions, isError } = useCompetitions(filters);

  const isLoading = isLoadingCompetitions || (!!managedOnly && managedClubsQuery.isLoading);
  const competitions = result?.data ?? [];
  const total = result?.total ?? 0;

  const deleteMutation = useDeleteCompetition();

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ competitionId: deleteTarget.id });
      notifySuccess(t('competitions.success.deleted', { name: deleteTarget.name }));
      setDeleteTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, t('competitions.errors.deleteFailed')).message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            {t('competitions.title')}
          </Typography>
          <Typography color="text.secondary">{clubId ? t('competitions.subtitleClub') : t('competitions.subtitleAdmin')}</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate(`${base}/competitions/create${clubId ? `?clubId=${clubId}` : ''}`)}
        >
          {t('competitions.createBtn')}
        </Button>
      </Stack>

      {/* Club selector — only shown in managed-only mode with multiple clubs */}
      {managedOnly && managedClubs.length > 1 && (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            CLB:
          </Typography>
          {managedClubs.map((club) => {
            const isActive = effectiveClubId === club.id;
            return (
              <Chip
                key={club.id}
                label={club.name}
                clickable
                color={isActive ? 'secondary' : 'default'}
                variant={isActive ? 'filled' : 'outlined'}
                onClick={() => {
                  setSelectedManagedClub(club.id);
                  setPage(0);
                }}
                size="small"
              />
            );
          })}
        </Stack>
      )}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {STATUS_TABS.map((tabItem) => (
            <Chip
              key={tabItem.key}
              label={tabItem.label}
              clickable
              color={tab === tabItem.key ? 'primary' : 'default'}
              variant={tab === tabItem.key ? 'filled' : 'outlined'}
              onClick={() => {
                setTab(tabItem.key);
                setPage(0);
              }}
              sx={{ fontWeight: tab === tabItem.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder={t('competitions.search')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                </InputAdornment>
              )
            }
          }}
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}
      {isError && <Alert severity="error">{t('competitions.errors.loadFailed')}</Alert>}
      {!isLoading && competitions.length === 0 && <Alert severity="info">{t('competitions.empty')}</Alert>}

      {!isLoading && competitions.length > 0 && (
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
                  <TableCell>{t('competitions.table.competition')}</TableCell>
                  <TableCell>{t('competitions.table.startDate')}</TableCell>
                  <TableCell>{t('competitions.table.endDate')}</TableCell>
                  <TableCell>{t('competitions.table.teams')}</TableCell>
                  <TableCell>{t('competitions.table.status')}</TableCell>
                  <TableCell align="right">{t('competitions.table.actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {competitions.map((comp) => (
                  <TableRow key={comp.id} hover sx={{ '& td': { py: 1.5 } }}>
                    <TableCell sx={{ maxWidth: 300 }}>
                      <Box>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {comp.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {comp.clubName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(comp.startDate)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(comp.endDate)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Typography variant="body2" fontWeight={600}>
                          {comp.approvedTeamCount}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          / {comp.teamCount} {t('competitions.table.total')}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={comp.status} color={statusColor(comp.status)} />
                    </TableCell>
                    <TableCell align="right">
                      <ActionMenu
                        competition={comp}
                        onEdit={() => navigate(`${base}/competitions/${comp.id}/edit`)}
                        onTeams={() => navigate(`${base}/competitions/${comp.id}/teams`)}
                        onDelete={() => setDeleteTarget(comp)}
                      />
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

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t('competitions.deleteDialog.title')}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t('competitions.deleteDialog.message', { name: deleteTarget?.name })}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending}>
            {t('competitions.deleteDialog.cancel')}
          </Button>
          <Button variant="contained" color="error" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? t('competitions.deleteDialog.confirming') : t('competitions.deleteDialog.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
