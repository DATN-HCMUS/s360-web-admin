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
import { useTranslation } from 'react-i18next';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useEvents, useDeleteEvent } from '../index';
import type { AdminEvent, EventStatus } from '../model/types';

type TabStatus = EventStatus | 'all';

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
  const { t } = useTranslation();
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
                {event.locationType === 'online' ? t('events.location.online') : (event.location ?? t('events.location.tbd'))}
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
          <Edit fontSize="small" sx={{ mr: 1 }} /> {t('events.actions.edit')}
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            onDelete();
          }}
          sx={{ color: 'error.main' }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} /> {t('events.actions.delete')}
        </MenuItem>
      </Menu>
    </Card>
  );
}

export default function EventsPage({ clubId }: { clubId?: string } = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const [tab, setTab] = useState<TabStatus>('upcoming');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AdminEvent | null>(null);

  const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
    { key: 'upcoming', label: t('events.tabs.upcoming') },
    { key: 'ongoing', label: t('events.tabs.ongoing') },
    { key: 'past', label: t('events.tabs.past') },
    { key: 'draft', label: t('events.tabs.draft') },
    { key: 'all', label: t('events.tabs.all') }
  ];

  const filters = { status: tab, search: search.trim() || undefined, ...(clubId && { clubId }) };
  const { data: result, isLoading, isError } = useEvents(filters);
  const deleteMutation = useDeleteEvent();

  const events = result?.data ?? [];

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ eventId: deleteTarget.id });
      notifySuccess(t('events.success.deleted', { title: deleteTarget.title }));
      setDeleteTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, t('events.errors.deleteFailed')).message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            {t('events.title')}
          </Typography>
          <Typography color="text.secondary">{t('events.subtitle')}</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate(`${base}/events/create`)}>
          {t('events.createBtn')}
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {STATUS_TABS.map((tabItem) => (
            <Chip
              key={tabItem.key}
              label={tabItem.label}
              clickable
              color={tab === tabItem.key ? 'primary' : 'default'}
              variant={tab === tabItem.key ? 'filled' : 'outlined'}
              onClick={() => setTab(tabItem.key)}
              sx={{ fontWeight: tab === tabItem.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder={t('events.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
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

      {isError && <Alert severity="error">{t('events.errors.loadFailed')}</Alert>}
      {!isLoading && events.length === 0 && <Alert severity="info">{t('events.empty')}</Alert>}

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
        <DialogTitle>{t('events.deleteDialog.title')}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t('events.deleteDialog.message', { title: deleteTarget?.title })}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending}>
            {t('events.deleteDialog.cancel')}
          </Button>
          <Button variant="contained" color="error" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? t('events.deleteDialog.confirming') : t('events.deleteDialog.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
