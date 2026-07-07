import { useRef, useState } from 'react';
import { Box, CircularProgress, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { CloudUpload, Delete, ImageOutlined } from '@mui/icons-material';

interface Props {
  label: string;
  hint?: string;
  aspectRatio?: '1:1' | '16:9' | 'free';
  value: string;
  onChange: (url: string) => void;
  error?: string;
  disabled?: boolean;
}

const ASPECT_PADDING: Record<'1:1' | '16:9' | 'free', string> = {
  '1:1': '100%',
  '16:9': '56.25%',
  free: '45%'
};

/** Simulates an upload in dev by converting to a blob URL */
async function mockUpload(file: File): Promise<string> {
  await new Promise((r) => setTimeout(r, 500));
  return URL.createObjectURL(file);
}

/** In production, call the real upload API here */
async function uploadImage(file: File): Promise<string> {
  if (import.meta.env.DEV) return mockUpload(file);
  // TODO: replace with real upload endpoint
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/v1/upload/image', { method: 'POST', body: form });
  const json = await res.json();
  return json.url as string;
}

export default function ImageUploadField({ label, hint, aspectRatio = 'free', value, onChange, error, disabled = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    handleFile(e.dataTransfer.files[0] ?? null);
  };

  const hasImage = !!value;
  const padding = ASPECT_PADDING[aspectRatio];

  return (
    <Box>
      <Typography variant="body2" fontWeight={600} sx={{ mb: 0.75 }}>
        {label}
      </Typography>

      {hasImage ? (
        /* Preview */
        <Box
          sx={{
            position: 'relative',
            borderRadius: 2,
            overflow: 'hidden',
            border: '1px solid',
            borderColor: error ? 'error.main' : 'divider'
          }}
        >
          <Box sx={{ position: 'relative', paddingTop: padding, width: '100%' }}>
            <Box
              component="img"
              src={value}
              alt={label}
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </Box>
          {!disabled && (
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'action.disabled',
                borderRadius: 2,
                p: 0.5
              }}
            >
              <Tooltip title="Thay ảnh">
                <IconButton size="small" sx={{ color: 'common.white' }} onClick={() => inputRef.current?.click()}>
                  <CloudUpload fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Xoá ảnh">
                <IconButton size="small" sx={{ color: 'error.light' }} onClick={() => onChange('')}>
                  <Delete fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Box>
      ) : (
        /* Drop zone */
        <Box
          onClick={() => !disabled && !uploading && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          sx={{
            position: 'relative',
            paddingTop: padding,
            borderRadius: 2,
            border: '2px dashed',
            borderColor: error ? 'error.main' : dragOver ? 'primary.main' : 'divider',
            bgcolor: dragOver ? 'primary.50' : 'action.hover',
            cursor: disabled ? 'default' : 'pointer',
            transition: 'border-color 0.2s, background-color 0.2s',
            '&:hover': !disabled ? { borderColor: 'primary.main', bgcolor: 'action.selected' } : {}
          }}
        >
          <Stack alignItems="center" justifyContent="center" spacing={0.5} sx={{ position: 'absolute', inset: 0 }}>
            {uploading ? (
              <CircularProgress size={28} />
            ) : (
              <>
                <ImageOutlined sx={{ fontSize: 36, color: 'text.disabled' }} />
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  Kéo thả ảnh vào đây
                </Typography>
                <Typography variant="caption" color="text.disabled">
                  hoặc click để chọn file
                </Typography>
              </>
            )}
          </Stack>
        </Box>
      )}

      {hint && !error && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          {hint}
        </Typography>
      )}
      {error && (
        <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
          {error}
        </Typography>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />
    </Box>
  );
}
