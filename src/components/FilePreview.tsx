import React from 'react';
import { Box, Typography, Stack, IconButton, Tooltip } from '@mui/material';
import { Description, Download, Visibility, Image as ImageIcon, PictureAsPdf } from '@mui/icons-material';
import FilePreviewDialog from './scholarship/FilePreviewDialog';

interface FilePreviewProps {
  url: string;
  name: string;
  onDownload?: () => void;
}

const FilePreview: React.FC<FilePreviewProps> = ({ url, name, onDownload }) => {
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(url) || /\.(jpg|jpeg|png|gif|webp)$/i.test(name);
  const isPdf = /\.pdf$/i.test(url) || /\.pdf$/i.test(name);

  const handleDownload = () => {
    if (onDownload) {
      onDownload();
    } else {
      window.open(url, '_blank');
    }
  };

  const [showPreview, setShowPreview] = React.useState(false);

  return (
    <>
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          p: 2,
          bgcolor: 'action.hover',
          transition: 'all 0.2s',
          '&:hover': {
            bgcolor: 'background.paper',
            borderColor: 'primary.main',
            boxShadow: (theme) => theme.shadows[1]
          }
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1.5} alignItems="center">
            {isImage ? <ImageIcon color="primary" /> : isPdf ? <PictureAsPdf color="error" /> : <Description color="action" />}
            <Box>
              <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>
                {name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {isImage ? 'Hình ảnh' : isPdf ? 'Tệp PDF' : 'Tài liệu'}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1}>
            <Tooltip title="Xem trước">
              <IconButton size="small" onClick={() => setShowPreview(true)} color="primary">
                <Visibility fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Tải về">
              <IconButton size="small" onClick={handleDownload}>
                <Download fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Box>

      <FilePreviewDialog open={showPreview} onClose={() => setShowPreview(false)} url={url} name={name} onDownload={handleDownload} />
    </>
  );
};

export default FilePreview;
