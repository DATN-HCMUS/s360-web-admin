import { useRef, useState } from 'react';
import { Alert, Avatar, Box, Button, Chip, IconButton, Paper, Stack, Typography, type ButtonProps } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  ArrowDownward,
  ArrowUpward,
  CheckCircle,
  CloudUpload,
  DeleteOutline,
  ErrorOutline,
  HourglassEmpty,
  Refresh,
  Schedule,
  PhotoLibraryOutlined
} from '@mui/icons-material';

import { useTranslation } from 'shared/hooks';

export const MAX_JOB_IMAGES = 12;
export const JOB_IMAGE_ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'] as const;

export type JobImageStatus = 'ready' | 'uploading' | 'failed';
export type JobImageOrigin = 'new' | 'existing';

export interface JobImageItem {
  id: string;
  previewUrl: string;
  uploadedUrl: string;
  uploadedAt: string;
  status: JobImageStatus;
  origin: JobImageOrigin;
  fileName?: string;
  file?: File;
  errorMessage?: string;
}

interface JobImagesFieldProps {
  images: JobImageItem[];
  onAddFiles: (files: File[]) => void | Promise<void>;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onRetry?: (id: string) => void | Promise<void>;
  error?: string;
  disabled?: boolean;
  isUploading?: boolean;
  maxImages?: number;
  dense?: boolean;
  buttonProps?: Partial<ButtonProps>;
}

const formatDateTime = (value: string, locale: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat(locale || 'en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(date);
};

const JobImagesField = ({
  images,
  onAddFiles,
  onRemove,
  onMove,
  onRetry,
  error,
  disabled = false,
  isUploading = false,
  maxImages = MAX_JOB_IMAGES,
  dense = false,
  buttonProps
}: JobImagesFieldProps) => {
  const theme = useTheme();
  const { t, currentLanguage } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const canAddMore = images.length < maxImages;
  const blocked = disabled || isUploading || !canAddMore;
  const helperText = t('createJob.imagesSubtitle', { count: maxImages });

  const handleFiles = (files: FileList | File[]) => {
    const selectedFiles = Array.from(files);
    if (!selectedFiles.length) return;

    void onAddFiles(selectedFiles);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      handleFiles(event.target.files);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);

    if (blocked) return;

    if (event.dataTransfer.files?.length) {
      handleFiles(event.dataTransfer.files);
    }
  };

  const getStatusChip = (item: JobImageItem) => {
    if (item.status === 'uploading') {
      return (
        <Chip size="small" icon={<HourglassEmpty sx={{ fontSize: 14 }} />} label={t('createJob.imageStatusUploading')} color="warning" />
      );
    }

    if (item.status === 'failed') {
      return <Chip size="small" icon={<ErrorOutline sx={{ fontSize: 14 }} />} label={t('createJob.imageStatusFailed')} color="error" />;
    }

    return (
      <Chip
        size="small"
        icon={item.origin === 'new' ? <Schedule sx={{ fontSize: 14 }} /> : <CheckCircle sx={{ fontSize: 14 }} />}
        label={item.origin === 'new' ? t('createJob.imageSourceNew') : t('createJob.imageSourceExisting')}
        color={item.origin === 'new' ? 'primary' : 'success'}
        variant="outlined"
      />
    );
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant={dense ? 'subtitle1' : 'h6'} fontWeight={700}>
            {t('createJob.images')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {helperText}
          </Typography>
        </Box>
        <Chip
          size="small"
          label={`${images.length}/${maxImages}`}
          color={canAddMore ? 'default' : 'warning'}
          variant={canAddMore ? 'outlined' : 'filled'}
          sx={{ alignSelf: 'center', fontWeight: 600 }}
        />
      </Stack>

      <Paper
        elevation={0}
        onDragOver={(event) => {
          event.preventDefault();
          if (!blocked) setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => {
          if (!blocked) inputRef.current?.click();
        }}
        sx={{
          p: 2.5,
          borderRadius: 2.5,
          border: '1px dashed',
          borderColor: isDragOver ? 'primary.main' : 'divider',
          bgcolor: isDragOver ? alpha(theme.palette.primary.main, 0.05) : 'background.paper',
          cursor: blocked ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          opacity: blocked && !images.length ? 0.7 : 1,
          '&:hover': blocked
            ? undefined
            : {
                borderColor: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.03)
              }
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
          <Avatar
            variant="rounded"
            sx={{
              width: 48,
              height: 48,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main'
            }}
          >
            <PhotoLibraryOutlined />
          </Avatar>

          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              {t('createJob.imagesDropzoneTitle')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {t('createJob.imagesDropzoneHint')}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'block' }}>
              {t('createJob.imagesConstraint', { count: maxImages })}
            </Typography>
          </Box>

          <Button
            {...buttonProps}
            variant="outlined"
            startIcon={<CloudUpload />}
            onClick={(event) => {
              event.stopPropagation();
              inputRef.current?.click();
            }}
            disabled={blocked}
          >
            {t('createJob.addImages')}
          </Button>
        </Stack>

        <input
          ref={inputRef}
          type="file"
          accept={JOB_IMAGE_ALLOWED_TYPES.join(',')}
          multiple
          onChange={handleFileInputChange}
          disabled={blocked}
          style={{ display: 'none' }}
        />
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {images.length > 0 ? (
        <Stack spacing={1.5}>
          {images.map((item, index) => {
            const uploadedAtLabel = formatDateTime(item.uploadedAt, currentLanguage || 'en-US');
            const canMoveUp = index > 0;
            const canMoveDown = index < images.length - 1;

            return (
              <Paper
                key={item.id}
                variant="outlined"
                sx={{
                  p: 1.5,
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  borderColor: item.status === 'failed' ? 'error.light' : 'divider'
                }}
              >
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
                  <Box
                    component="img"
                    src={item.previewUrl}
                    alt={item.fileName || `${t('createJob.imageAlt')} ${index + 1}`}
                    loading="lazy"
                    sx={{
                      width: { xs: '100%', sm: 112 },
                      height: { xs: 180, sm: 84 },
                      objectFit: 'cover',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'action.hover',
                      flexShrink: 0
                    }}
                  />

                  <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} flexWrap="wrap">
                      <Typography variant="subtitle2" fontWeight={700} noWrap>
                        {item.fileName || `${t('createJob.imageItem')} ${index + 1}`}
                      </Typography>
                      {getStatusChip(item)}
                    </Stack>

                    <Typography variant="body2" color="text.secondary">
                      {uploadedAtLabel
                        ? `${t('createJob.imageUploadedAt')}: ${uploadedAtLabel}`
                        : t('createJob.imageUploadedAtUnavailable')}
                    </Typography>

                    {item.errorMessage && (
                      <Typography variant="body2" color="error.main">
                        {item.errorMessage}
                      </Typography>
                    )}

                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      <IconButton size="small" onClick={() => onMove(item.id, 'up')} disabled={!canMoveUp || disabled}>
                        <ArrowUpward fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => onMove(item.id, 'down')} disabled={!canMoveDown || disabled}>
                        <ArrowDownward fontSize="small" />
                      </IconButton>
                      {item.status === 'failed' && onRetry && (
                        <IconButton size="small" onClick={() => void onRetry(item.id)} disabled={disabled}>
                          <Refresh fontSize="small" />
                        </IconButton>
                      )}
                      <IconButton size="small" color="error" onClick={() => onRemove(item.id)} disabled={disabled}>
                        <DeleteOutline fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Stack>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      ) : (
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 2,
            borderStyle: 'dashed',
            textAlign: 'center',
            color: 'text.secondary'
          }}
        >
          <Typography variant="body2">{t('createJob.imagesEmpty')}</Typography>
        </Paper>
      )}
    </Stack>
  );
};

export default JobImagesField;
