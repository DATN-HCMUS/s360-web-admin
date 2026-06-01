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
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useCompetitions, useDeleteCompetition } from '../index';
import type { AdminCompetition, CompetitionStatus } from '../model/types';

type TabStatus = CompetitionStatus | 'all';

const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
  { key: 'registration', label: 'Registration' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'completed', label: 'Completed' },
  { key: 'draft', label: 'Draft' },
  { key: 'all', label: 'All' }
];

const statusColor = (status: CompetitionStatus) => {
  if (status === 'registration') return 'primary' as const;
  if (status === 'ongoing') return 'success' as const;
  if (status === 'completed') return 'default' as const;
  if (status === 'cancelled') return 'error' as const;
  return 'warning' as const;
};

const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

function ActionMenu({
  competition,
  onEdit,
  onTeams,
  onDelete
}: {
  competition: AdminCompetition;
  onEdit: () => void;
  onTeams: () => void;
  onDelete: () => void;
}) {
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
          <Edit fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            onTeams();
          }}
        >
          <People fontSize="small" sx={{ mr: 1 }} /> Manage Teams
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            onDelete();
          }}
          sx={{ color: 'error.main' }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </>
  );
}

export default function CompetitionsPage({ clubId }: { clubId?: string } = {}) {
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const [tab, setTab] = useState<TabStatus>('registration');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState<AdminCompetition | null>(null);

  const filters = { status: tab, search: search.trim() || undefined, page, pageSize, ...(clubId && { clubId }) };
  const { data: result, isLoading, isError } = useCompetitions(filters);
  const deleteMutation = useDeleteCompetition();

  const competitions = result?.data ?? [];
  const total = result?.total ?? 0;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ competitionId: deleteTarget.id });
      notifySuccess(`"${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to delete competition.').message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Competitions
          </Typography>
          <Typography color="text.secondary">
            {clubId ? 'Manage competitions for this club.' : 'Manage club competitions and team registrations.'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate(`${base}/competitions/create${clubId ? `?clubId=${clubId}` : ''}`)}
        >
          Create Competition
        </Button>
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
          placeholder="Search competitions..."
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
      {isError && <Alert severity="error">Failed to load competitions.</Alert>}
      {!isLoading && competitions.length === 0 && <Alert severity="info">No competitions found.</Alert>}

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
                  <TableCell>Competition</TableCell>
                  <TableCell>Start Date</TableCell>
                  <TableCell>End Date</TableCell>
                  <TableCell>Teams</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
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
                          / {comp.teamCount} total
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
        <DialogTitle>Delete Competition</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete "{deleteTarget?.name}"? This action cannot be undone.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending}>
            Cancel
          </Button>
          <Button variant="contained" color="error" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
