import { useState } from 'react';
import { Avatar, Box, Button, Card, CardActionArea, Chip, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import { Add, EmojiEvents, HowToReg, Newspaper, People } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useManagedClubs } from '../index';
import type { AdminClub } from '../model/types';
import CreateClubDialog from './CreateClubDialog';

function StatItem({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <Stack flex={1} alignItems="center" spacing={0.25} sx={{ py: 1 }}>
      <Stack direction="row" alignItems="center" spacing={0.5}>
        <Box sx={{ color: 'text.secondary', display: 'flex', '& svg': { fontSize: '0.9rem' } }}>{icon}</Box>
        <Typography variant="subtitle2" fontWeight={700}>
          {value}
        </Typography>
      </Stack>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
}

function ClubCard({ club }: { club: AdminClub }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        transition: 'box-shadow 0.2s, transform 0.15s',
        '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' }
      }}
    >
      <CardActionArea onClick={() => navigate(`/club-manager/clubs/${club.id}`)} sx={{ display: 'block' }}>
        {/* Cover image */}
        {club.coverUrl ? (
          <Box
            component="img"
            src={club.coverUrl}
            alt=""
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
            sx={{ width: '100%', height: 100, objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <Box
            sx={(theme) => ({
              width: '100%',
              height: 80,
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`
            })}
          />
        )}

        <Box sx={{ p: 2.5 }}>
          {/* Logo + name + privacy */}
          <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 1.5 }}>
            <Avatar
              src={club.logoUrl ?? undefined}
              sx={{
                width: 52,
                height: 52,
                borderRadius: 2.5,
                fontSize: '1.1rem',
                fontWeight: 700,
                border: '2px solid',
                borderColor: 'background.paper',
                mt: -3.5,
                boxShadow: 2,
                flexShrink: 0
              }}
            >
              {club.name.charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={700} noWrap>
                {club.name}
              </Typography>
              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.25 }}>
                <Chip
                  label={t(`clubManager.management.privacy.${club.privacyMode}`)}
                  size="small"
                  variant="outlined"
                  sx={{ height: 18, fontSize: '0.65rem' }}
                />
                {club.tags[0] && <Chip label={club.tags[0]} size="small" sx={{ height: 18, fontSize: '0.65rem' }} />}
              </Stack>
            </Box>
            {club.pendingRequestCount > 0 && (
              <Chip
                label={club.pendingRequestCount}
                size="small"
                color="warning"
                sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700, minWidth: 26, mt: 0.25 }}
              />
            )}
          </Stack>

          {/* Description */}
          {club.description && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 1.5,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {club.description}
            </Typography>
          )}

          <Divider sx={{ mb: 0.5 }} />

          {/* Stats */}
          <Stack direction="row" divider={<Divider orientation="vertical" flexItem />}>
            <StatItem icon={<People />} value={club.memberCount} label={t('clubManager.myClubs.members')} />
            <StatItem icon={<HowToReg />} value={club.pendingRequestCount} label={t('clubManager.myClubs.pending')} />
            <StatItem icon={<Newspaper />} value={club.postCount} label={t('clubManager.myClubs.posts')} />
            <StatItem icon={<EmojiEvents />} value={club.eventCount} label={t('clubManager.myClubs.events')} />
          </Stack>
        </Box>
      </CardActionArea>
    </Card>
  );
}

export default function MyClubsPage() {
  const { t } = useTranslation();
  const [createOpen, setCreateOpen] = useState(false);
  const { data: clubs = [], isLoading } = useManagedClubs();

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      {/* Header */}
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={800}>
            {t('clubManager.myClubs.title')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.25 }}>
            {t('clubManager.myClubs.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateOpen(true)}
          sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
        >
          {t('clubManager.management.createNew')}
        </Button>
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 10 }}>
          <CircularProgress />
        </Stack>
      )}

      {/* Empty state */}
      {!isLoading && clubs.length === 0 && (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <Stack alignItems="center" spacing={2.5} sx={{ py: 10 }}>
            <Box
              sx={(theme) => ({
                width: 72,
                height: 72,
                borderRadius: 4,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              <People sx={{ fontSize: 36 }} />
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" fontWeight={700}>
                {t('clubManager.management.noClubsTitle')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {t('clubManager.management.noClubsSubtitle')}
              </Typography>
            </Box>
            <Button variant="contained" startIcon={<Add />} size="large" onClick={() => setCreateOpen(true)}>
              {t('clubManager.management.createFirst')}
            </Button>
          </Stack>
        </Card>
      )}

      {/* Grid */}
      {!isLoading && clubs.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' },
            gap: 2.5
          }}
        >
          {clubs.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </Box>
      )}

      <CreateClubDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </Stack>
  );
}
