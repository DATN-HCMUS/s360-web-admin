import { useState, useRef, useEffect } from 'react';
import { Box, Button, Card, CircularProgress, Stack, Typography, Alert } from '@mui/material';
import { CloudUpload, Close } from '@mui/icons-material';

interface ImageUploadFieldProps {
  imageUrl?: string;
  onUpload: (file: File) => Promise<void>;
  isLoading?: boolean;
  error?: string;
  onClear?: () => void;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const ImageUploadField = ({ imageUrl, onUpload, isLoading = false, error, onClear }: ImageUploadFieldProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | undefined>(imageUrl);
  const [uploadError, setUploadError] = useState<string | null>(error || null);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    setPreview(imageUrl);
  }, [imageUrl]);

  useEffect(() => {
    setUploadError(error || null);
  }, [error]);

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: 'Invalid file type. Only JPG, JPEG, PNG, GIF, and WebP images are allowed.'
      };
    }

    if (file.size > MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit. Please select a smaller image.`
      };
    }

    return { valid: true };
  };

  const handleFileSelect = async (file: File) => {
    const validation = validateFile(file);

    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid file');
      return;
    }

    setUploadError(null);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    try {
      await onUpload(file);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload image';
      setUploadError(errorMessage);
      setPreview(undefined);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemoveImage = () => {
    setPreview(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setUploadError(null);
    onClear?.();
  };

  const imageToDisplay = preview || imageUrl;

  return (
    <Stack spacing={2}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
        Scholarship Image
      </Typography>

      {imageToDisplay ? (
        <Card sx={{ position: 'relative', overflow: 'hidden' }}>
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              paddingBottom: '56.25%',
              backgroundColor: 'action.hover',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <img
              src={imageToDisplay}
              alt="Scholarship"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
            {isLoading && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  backgroundColor: 'rgba(0,0,0,0.5)', // eslint-disable-line mui-theme-tokens/no-hardcoded-colors
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <CircularProgress sx={{ color: 'common.white' }} />
              </Box>
            )}
            {!isLoading && (
              <Button
                size="small"
                variant="contained"
                color="error"
                startIcon={<Close />}
                onClick={handleRemoveImage}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  zIndex: 1
                }}
              >
                Remove
              </Button>
            )}
          </Box>
        </Card>
      ) : (
        <Card
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          sx={{
            p: 3,
            textAlign: 'center',
            cursor: 'pointer',
            border: '2px dashed',
            borderColor: isDragOver ? 'primary.main' : 'divider',
            backgroundColor: isDragOver ? 'action.hover' : 'background.paper',
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: 'action.hover'
            }
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <Stack spacing={1} alignItems="center">
            <CloudUpload sx={{ fontSize: '2.5rem', color: 'primary.main' }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Drag and drop your image here
            </Typography>
            <Typography variant="caption" color="text.secondary">
              or click to select
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              Supported formats: JPG, PNG, GIF, WebP (Max 5MB)
            </Typography>
          </Stack>
        </Card>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
        disabled={isLoading}
      />

      {uploadError && (
        <Alert severity="error" onClose={() => setUploadError(null)}>
          {uploadError}
        </Alert>
      )}

      {!imageToDisplay && (
        <Button variant="outlined" startIcon={<CloudUpload />} onClick={() => fileInputRef.current?.click()} disabled={isLoading} fullWidth>
          {isLoading ? 'Uploading...' : 'Choose Image'}
        </Button>
      )}
    </Stack>
  );
};

export default ImageUploadField;
