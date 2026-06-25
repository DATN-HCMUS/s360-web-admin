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
import { ArrowBack, CalendarMonth, CheckCircleOutline, CancelOutlined, LinkOutlined, LocationOn, OpenInNew } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { usePost, useApprovePost, useDeclinePost } from '../index';
import type { AdminPost } from '../model/types';

const formatDate = (value: string) => new Date(value).toLocaleString('vi-VN');

const statusColor = (status: string) => {
  if (status === 'published') return 'success' as const;
  if (status === 'declined') return 'error' as const;
  return 'warning' as const;
};

const isEventPost = (post: AdminPost) => post.tags.some((tag) => tag.toLowerCase() === 'event') || Boolean(post.eventMetadata);

export default function PostDetailPage() {
  const { t } = useTranslation();
  const { postId = '' } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();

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
      <Stack direction="row" alignItems="center" spacing={1}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(`${base}/posts`)} variant="text" color="inherit">
          {t('posts.detail.backBtn')}
        </Button>
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">{t('posts.detail.errors.loadFailed')}</Alert>}

      {!isLoading && post && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 380px' },
            gap: 3,
            alignItems: 'start'
          }}
        >
          {/* Left: Article preview */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {post.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" variant="outlined" />
                  ))}
                </Stack>

                <Typography variant="h4" fontWeight={700}>
                  {post.title}
                </Typography>

                {post.thumbnailUrl && (
                  <Box
                    component="img"
                    src={post.thumbnailUrl}
                    alt={post.title}
                    sx={{
                      width: '100%',
                      maxHeight: 360,
                      objectFit: 'cover',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  />
                )}

                {isEventPost(post) && post.eventMetadata && (
                  <Card variant="outlined" sx={{ borderRadius: 2, bgcolor: 'action.hover' }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack spacing={1.5}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <CalendarMonth fontSize="small" color="secondary" />
                          <Typography variant="subtitle2" fontWeight={700}>
                            {t('posts.detail.eventInfo')}
                          </Typography>
                          <Chip label="Event" size="small" color="secondary" sx={{ ml: 'auto' }} />
                        </Stack>
                        <Typography variant="body2">
                          {formatDate(post.eventMetadata.startTime)} - {formatDate(post.eventMetadata.endTime)}
                        </Typography>
                        {(post.eventMetadata.location || post.eventMetadata.onlinePlatform) && (
                          <Stack direction="row" spacing={1} alignItems="center">
                            <LocationOn fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              {post.eventMetadata.location || post.eventMetadata.onlinePlatform}
                            </Typography>
                          </Stack>
                        )}
                        {post.eventMetadata.externalRegistrationLink && (
                          <Stack spacing={1}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <LinkOutlined fontSize="small" color="action" />
                              <Typography variant="body2" color="primary.main" sx={{ wordBreak: 'break-all' }}>
                                {post.eventMetadata.externalRegistrationLink}
                              </Typography>
                            </Stack>
                            <Button
                              variant="contained"
                              size="small"
                              endIcon={<OpenInNew />}
                              onClick={() =>
                                window.open(post.eventMetadata?.externalRegistrationLink || '', '_blank', 'noopener,noreferrer')
                              }
                              sx={{ alignSelf: 'flex-start' }}
                            >
                              Đăng ký
                            </Button>
                          </Stack>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                )}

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

          {/* Right: Review panel */}
          <Stack spacing={2}>
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  {t('posts.detail.panel.title')}
                </Typography>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                      {t('posts.detail.panel.author')}
                    </Typography>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Avatar src={post.author.avatarUrl ?? undefined} sx={{ width: 40, height: 40 }}>
                        {post.author.fullName.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {post.author.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {post.author.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>

                  <Divider />

                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                      {t('posts.detail.panel.club')}
                    </Typography>
                    <Typography variant="body2">{post.clubName}</Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                      {t('posts.detail.panel.submitted')}
                    </Typography>
                    <Typography variant="body2">{formatDate(post.submittedAt)}</Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                      {t('posts.detail.panel.status')}
                    </Typography>
                    <Chip label={post.status} color={statusColor(post.status)} size="small" />
                  </Box>

                  {post.declineReason && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                        {t('posts.detail.panel.declineReason')}
                      </Typography>
                      <Typography variant="body2" color="error.main">
                        {post.declineReason}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {post.status === 'pending' && (
              <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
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
      )}
    </Stack>
  );
}
