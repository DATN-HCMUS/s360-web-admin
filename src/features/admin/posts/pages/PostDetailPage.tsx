import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  ArrowBack,
  CalendarMonth,
  CheckCircleOutline,
  CancelOutlined,
  LocationOn,
  OpenInNew,
  PushPin,
  ThumbUp,
  ChatBubbleOutline,
  Visibility,
  AttachFile,
  ImageOutlined,
  ErrorOutline
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { usePost, useApprovePost, useDeclinePost } from '../index';
import type { AdminPost } from '../model/types';

const formatDate = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

const statusColor = (status: string) => {
  if (status === 'published') return 'success' as const;
  if (status === 'declined') return 'error' as const;
  return 'warning' as const;
};

const isEventPost = (post: AdminPost) =>
  post.type === 'event' || post.tags.some((t) => t.toLowerCase() === 'event') || Boolean(post.eventMetadata);

const isImageUrl = (url: string) => /\.(jpe?g|png|gif|webp|avif|svg)(\?.*)?$/i.test(url);

function PanelRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 0.5, letterSpacing: '0.5px' }}>
        {label}
      </Typography>
      {children}
    </Box>
  );
}

export default function PostDetailPage() {
  const { t } = useTranslation();
  const { postId = '' } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { data: post, isLoading, isError } = usePost(postId);
  const approveMutation = useApprovePost();
  const declineMutation = useDeclinePost();

  const [showDeclineForm, setShowDeclineForm] = useState(false);
  const [declineReason, setDeclineReason] = useState('');

  const handleApprove = async () => {
    if (!post) return;
    try {
      await approveMutation.mutateAsync({ postId: post.id, clubId: post.clubId });
      notifySuccess(t('posts.detail.success.approved'));
    } catch (error) {
      notifyError(parseApiError(error, t('posts.detail.errors.approveFailed')).message);
    }
  };

  const handleDecline = async () => {
    if (!post || !declineReason.trim()) return;
    try {
      await declineMutation.mutateAsync({ postId: post.id, reason: declineReason.trim(), clubId: post.clubId });
      notifySuccess(t('posts.detail.success.declined'));
      setShowDeclineForm(false);
      setDeclineReason('');
    } catch (error) {
      notifyError(parseApiError(error, t('posts.detail.errors.declineFailed')).message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} variant="text" color="inherit" sx={{ alignSelf: 'flex-start' }}>
        {t('posts.detail.backBtn')}
      </Button>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 8 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">{t('posts.detail.errors.loadFailed')}</Alert>}

      {!isLoading && post && (
        <Stack spacing={2.5}>
          {/* Declined banner */}
          {post.status === 'declined' && (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'error.light',
                bgcolor: (theme) => alpha(theme.palette.error.main, 0.06)
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <ErrorOutline sx={{ color: 'error.main', mt: 0.25, flexShrink: 0 }} />
                <Stack spacing={1}>
                  <Typography variant="subtitle2" fontWeight={700} color="error.main">
                    {t('posts.detail.declinedBanner.title')}
                  </Typography>
                  {(post.declineReasons ?? []).length > 0 ? (
                    <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                      {(post.declineReasons ?? []).map((r, i) => (
                        <Typography key={i} component="li" variant="body2" color="error.dark">
                          {r}
                        </Typography>
                      ))}
                    </Box>
                  ) : post.declineReason ? (
                    <Typography variant="body2" color="error.dark">
                      {post.declineReason}
                    </Typography>
                  ) : null}
                  {post.declineNote && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      {t('posts.detail.declinedBanner.note')}: {post.declineNote}
                    </Typography>
                  )}
                </Stack>
              </Stack>
            </Box>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1fr 360px' },
              gap: 3,
              alignItems: 'start'
            }}
          >
            {/* ── Left: Article ─────────────────────────────────── */}
            <Stack spacing={2.5}>
              <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack spacing={2.5}>
                    {/* Author row */}
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar src={post.author.avatarUrl ?? undefined} sx={{ width: 40, height: 40 }}>
                        {post.author.fullName.charAt(0)}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={700}>
                          {post.author.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(post.submittedAt)}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={0.75} flexShrink={0}>
                        {post.pinned && (
                          <Chip
                            icon={<PushPin sx={{ fontSize: '0.85rem !important' }} />}
                            label={t('posts.detail.pinnedBadge')}
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        )}
                        {isEventPost(post) && <Chip label={t('posts.detail.type.event')} size="small" color="secondary" />}
                        {post.tags
                          .filter((tag) => tag.toLowerCase() !== 'event')
                          .map((tag) => (
                            <Chip key={tag} label={tag} size="small" variant="outlined" />
                          ))}
                      </Stack>
                    </Stack>

                    {/* Title */}
                    {post.title && (
                      <Typography variant="h4" fontWeight={700}>
                        {post.title}
                      </Typography>
                    )}

                    {/* Banner / thumbnail */}
                    {post.thumbnailUrl && (
                      <Box
                        component="img"
                        src={post.thumbnailUrl}
                        alt={post.title}
                        sx={{
                          width: '100%',
                          maxHeight: 400,
                          objectFit: 'cover',
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: 'divider'
                        }}
                      />
                    )}

                    {/* Event Info Box */}
                    {isEventPost(post) && post.eventMetadata && (
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: 'secondary.light',
                          bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.06)
                        }}
                      >
                        <Stack spacing={1.5}>
                          <Typography variant="subtitle2" fontWeight={700} color="secondary.main">
                            {t('posts.detail.eventInfo')}
                          </Typography>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <CalendarMonth fontSize="small" color="secondary" />
                            <Typography variant="body2">
                              {formatDate(post.eventMetadata.startTime)}
                              {post.eventMetadata.endTime && ` — ${formatDate(post.eventMetadata.endTime)}`}
                            </Typography>
                          </Stack>
                          {(post.eventMetadata.location || post.eventMetadata.onlinePlatform) && (
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <LocationOn fontSize="small" color="action" />
                              <Typography variant="body2" color="text.secondary">
                                {post.eventMetadata.location || post.eventMetadata.onlinePlatform}
                              </Typography>
                            </Stack>
                          )}
                          {post.eventMetadata.externalRegistrationLink && (
                            <Button
                              variant="contained"
                              size="small"
                              color="secondary"
                              endIcon={<OpenInNew />}
                              onClick={() => window.open(post.eventMetadata!.externalRegistrationLink!, '_blank', 'noopener,noreferrer')}
                              sx={{ alignSelf: 'flex-start', borderRadius: 6 }}
                            >
                              {t('posts.detail.registerBtn')}
                            </Button>
                          )}
                        </Stack>
                      </Box>
                    )}

                    {/* Content */}
                    <Box
                      sx={{
                        lineHeight: 1.8,
                        color: 'text.primary',
                        '& p': { mb: 1.5 },
                        '& h1, & h2, & h3': { fontWeight: 700, mt: 2, mb: 1 },
                        '& img': { maxWidth: '100%', borderRadius: 1 },
                        '& a': { color: 'primary.main' }
                      }}
                      dangerouslySetInnerHTML={{ __html: post.content }}
                    />
                  </Stack>
                </CardContent>
              </Card>

              {/* Attachments */}
              {(post.attachments ?? []).length > 0 && (
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      {t('posts.detail.attachments')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                        gap: 1.5,
                        mt: 1.5
                      }}
                    >
                      {(post.attachments ?? []).map((url, i) =>
                        isImageUrl(url) ? (
                          <Box
                            key={i}
                            component="img"
                            src={url}
                            alt={`attachment-${i}`}
                            sx={{
                              width: '100%',
                              aspectRatio: '4/3',
                              objectFit: 'cover',
                              borderRadius: 2,
                              border: '1px solid',
                              borderColor: 'divider',
                              cursor: 'pointer'
                            }}
                            onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
                          />
                        ) : (
                          <Box
                            key={i}
                            component="a"
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              p: 1.5,
                              borderRadius: 2,
                              border: '1px solid',
                              borderColor: 'divider',
                              textDecoration: 'none',
                              color: 'text.primary',
                              bgcolor: 'action.hover',
                              '&:hover': { bgcolor: 'action.selected' }
                            }}
                          >
                            {url.startsWith('http') && !isImageUrl(url) ? (
                              <ImageOutlined fontSize="small" color="action" />
                            ) : (
                              <AttachFile fontSize="small" color="action" />
                            )}
                            <Typography variant="caption" noWrap sx={{ flex: 1 }}>
                              {url.split('/').pop() || url}
                            </Typography>
                            <OpenInNew sx={{ fontSize: 14, color: 'text.disabled', flexShrink: 0 }} />
                          </Box>
                        )
                      )}
                    </Box>
                  </CardContent>
                </Card>
              )}

              {/* Stats bar */}
              {post.stats && (
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardContent sx={{ p: 2 }}>
                    <Stack direction="row" spacing={3} divider={<Divider orientation="vertical" flexItem />}>
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <ThumbUp sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {t('posts.detail.stats.likes', { count: post.stats.likesCount })}
                        </Typography>
                      </Stack>
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <ChatBubbleOutline sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {t('posts.detail.stats.comments', { count: post.stats.commentsCount })}
                        </Typography>
                      </Stack>
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <Visibility sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {t('posts.detail.stats.views', { count: post.stats.viewsCount })}
                        </Typography>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Stack>

            {/* ── Right: Review panel ───────────────────────────── */}
            <Stack spacing={2}>
              <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                    {t('posts.detail.panel.title')}
                  </Typography>

                  <Stack spacing={2} divider={<Divider />}>
                    {/* Author */}
                    <PanelRow label={t('posts.detail.panel.author')}>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Avatar src={post.author.avatarUrl ?? undefined} sx={{ width: 36, height: 36 }}>
                          {post.author.fullName.charAt(0)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {post.author.fullName}
                          </Typography>
                          {post.author.email && (
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {post.author.email}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </PanelRow>

                    {/* Club */}
                    <PanelRow label={t('posts.detail.panel.club')}>
                      <Typography variant="body2">{post.clubName || '—'}</Typography>
                    </PanelRow>

                    {/* Submitted */}
                    <PanelRow label={t('posts.detail.panel.submitted')}>
                      <Typography variant="body2">{formatDate(post.submittedAt)}</Typography>
                      {post.reviewedAt && (
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(post.reviewedAt)}
                        </Typography>
                      )}
                    </PanelRow>

                    {/* Status */}
                    <PanelRow label={t('posts.detail.panel.status')}>
                      <Chip label={post.status} color={statusColor(post.status)} size="small" />
                    </PanelRow>

                    {/* Type */}
                    <PanelRow label={t('posts.detail.panel.type')}>
                      <Typography variant="body2">
                        {isEventPost(post) ? t('posts.detail.type.event') : t('posts.detail.type.post')}
                      </Typography>
                    </PanelRow>

                    {/* Visibility */}
                    {post.visibility && (
                      <PanelRow label={t('posts.detail.panel.visibility')}>
                        <Typography variant="body2">{t(`posts.detail.visibility.${post.visibility}`)}</Typography>
                      </PanelRow>
                    )}

                    {/* Pinned */}
                    <PanelRow label={t('posts.detail.panel.pinned')}>
                      <Typography variant="body2">{post.pinned ? t('posts.detail.yes') : t('posts.detail.no')}</Typography>
                    </PanelRow>

                    {/* Allow comments */}
                    {post.allowComments !== undefined && (
                      <PanelRow label={t('posts.detail.panel.allowComments')}>
                        <Typography variant="body2">{post.allowComments ? t('posts.detail.yes') : t('posts.detail.no')}</Typography>
                      </PanelRow>
                    )}

                    {/* Decline reasons */}
                    {post.status === 'declined' && (
                      <PanelRow label={t('posts.detail.panel.declineReason')}>
                        {(post.declineReasons ?? []).length > 0 ? (
                          <Box component="ul" sx={{ m: 0, pl: 2 }}>
                            {(post.declineReasons ?? []).map((r, i) => (
                              <Typography key={i} component="li" variant="body2" color="error.main">
                                {r}
                              </Typography>
                            ))}
                          </Box>
                        ) : (
                          <Typography variant="body2" color="error.main">
                            {post.declineReason ?? '—'}
                          </Typography>
                        )}
                        {post.declineNote && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic', display: 'block', mt: 0.5 }}>
                            {t('posts.detail.panel.declineNote')}: {post.declineNote}
                          </Typography>
                        )}
                      </PanelRow>
                    )}
                  </Stack>
                </CardContent>
              </Card>

              {/* Actions */}
              {post.status === 'pending' && (
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                      {t('posts.detail.actions.title')}
                    </Typography>

                    <Stack spacing={1.5}>
                      <Button
                        fullWidth
                        variant="contained"
                        color="success"
                        startIcon={<CheckCircleOutline />}
                        onClick={handleApprove}
                        disabled={approveMutation.isPending}
                      >
                        {approveMutation.isPending ? t('posts.detail.actions.approving') : t('posts.detail.actions.approvePublish')}
                      </Button>

                      {!showDeclineForm ? (
                        <Button
                          fullWidth
                          variant="outlined"
                          color="error"
                          startIcon={<CancelOutlined />}
                          onClick={() => setShowDeclineForm(true)}
                        >
                          {t('posts.detail.actions.decline')}
                        </Button>
                      ) : (
                        <Stack spacing={1.5}>
                          <TextField
                            label={t('posts.detail.actions.declineReason')}
                            value={declineReason}
                            onChange={(e) => setDeclineReason(e.target.value)}
                            multiline
                            minRows={3}
                            fullWidth
                            required
                            helperText={t('posts.detail.actions.declineReasonHelper')}
                          />
                          <Stack direction="row" spacing={1}>
                            <Button
                              fullWidth
                              variant="contained"
                              color="error"
                              onClick={handleDecline}
                              disabled={declineMutation.isPending || !declineReason.trim()}
                            >
                              {declineMutation.isPending ? t('posts.detail.actions.declining') : t('posts.detail.actions.confirmDecline')}
                            </Button>
                            <Button fullWidth variant="outlined" onClick={() => setShowDeclineForm(false)}>
                              {t('posts.detail.actions.cancel')}
                            </Button>
                          </Stack>
                        </Stack>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Stack>
          </Box>
        </Stack>
      )}
    </Stack>
  );
}
