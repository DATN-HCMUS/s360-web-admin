import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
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
  TextField,
  Typography
} from '@mui/material';
import { Add, Search, MoreVert, Edit, Delete, LocationOn, Computer, People, CalendarMonth } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useEvents, useDeleteEvent } from '../index';
import type { AdminEvent, EventStatus } from '../model/types';

type TabStatus = EventStatus | 'all';

const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'past', label: 'Past' },
  { key: 'draft', label: 'Draft' },
  { key: 'all', label: 'All' }
];

const statusColor = (status: EventStatus) => {
  if (status === 'upcoming') return 'primary' as const;
  if (status === 'ongoing') return 'success' as const;
  if (status === 'past') return 'default' as const;
  if (status === 'cancelled') return 'error' as const;
  return 'warning' as const;
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function EventCard({ event, onEdit, onDelete }: { event: AdminEvent; onEdit: () => void; onDelete: () => void }) {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

  return (
    <Card variant="outlined" sx={{ borderRadius: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {event.bannerUrl && <CardMedia component="img" height={140} image={event.bannerUrl} alt={event.title} sx={{ objectFit: 'cover' }} />}
      {!event.bannerUrl && (
        <Box
          sx={{
            height: 140,
            bgcolor: 'action.hover',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <CalendarMonth sx={{ fontSize: 48, color: 'text.disabled' }} />
        </Box>
      )}
      <CardContent sx={{ flex: 1, p: 2 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={event.status} color={statusColor(event.status)} />
                <Chip size="small" label={event.type} variant="outlined" />
              </Stack>
              <Typography variant="subtitle2" fontWeight={700} noWrap>
                {event.title}
              </Typography>
            </Stack>
            <IconButton size="small" onClick={(e) => setMenuAnchor(e.currentTarget)}>
              <MoreVert fontSize="small" />
            </IconButton>
          </Stack>

          <Stack spacing={0.5}>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <CalendarMonth sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {formatDate(event.startAt)}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              {event.locationType === 'online' ? (
                <Computer sx={{ fontSize: 14, color: 'text.secondary' }} />
              ) : (
                <LocationOn sx={{ fontSize: 14, color: 'text.secondary' }} />
              )}
              <Typography variant="caption" color="text.secondary" noWrap>
                {event.locationType === 'online' ? 'Online' : (event.location ?? 'TBD')}
              </Typography>
            </Stack>
            {event.maxParticipants && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <People sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">
                  {event.registeredCount} / {event.maxParticipants}
                </Typography>
              </Stack>
            )}
          </Stack>

          <Typography variant="caption" color="text.secondary">
            {event.clubName}
          </Typography>
        </Stack>
      </CardContent>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            onEdit();
          }}
        >
          <Edit fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            onDelete();
          }}
          sx={{ color: 'error.main' }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </Card>
  );
}

export default function EventsPage({ clubId }: { clubId?: string } = {}) {
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const [tab, setTab] = useState<TabStatus>('upcoming');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AdminEvent | null>(null);

  const filters = { status: tab, search: search.trim() || undefined, ...(clubId && { clubId }) };
  const { data: result, isLoading, isError } = useEvents(filters);
  const deleteMutation = useDeleteEvent();

  const events = result?.data ?? [];

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ eventId: deleteTarget.id });
      notifySuccess(`"${deleteTarget.title}" deleted.`);
      setDeleteTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to delete event.').message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Events
          </Typography>
          <Typography color="text.secondary">Manage club events, workshops, and activities.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate(`${base}/events/create`)}>
          Create Event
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
              onClick={() => setTab(t.key)}
              sx={{ fontWeight: tab === t.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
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

      {isError && <Alert severity="error">Failed to load events.</Alert>}
      {!isLoading && events.length === 0 && <Alert severity="info">No events found.</Alert>}

      {!isLoading && events.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)'
            },
            gap: 2
          }}
        >
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onEdit={() => navigate(`${base}/events/${event.id}/edit`)}
              onDelete={() => setDeleteTarget(event)}
            />
          ))}
        </Box>
      )}

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} fullWidth maxWidth="xs">
        <DialogTitle>Delete Event</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete "{deleteTarget?.title}"? This action cannot be undone.</DialogContentText>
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
