import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  Stack,
  useTheme,
  alpha
} from '@mui/material';
import { Close, Download } from '@mui/icons-material';

interface FilePreviewDialogProps {
  open: boolean;
  onClose: () => void;
  url: string;
  name: string;
  onDownload?: () => void;
}

const FilePreviewDialog: React.FC<FilePreviewDialogProps> = ({ open, onClose, url, name, onDownload }) => {
  const theme = useTheme();
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(url) || /\.(jpg|jpeg|png|gif|webp)$/i.test(name);
  const isPdf = /\.pdf$/i.test(url) || /\.pdf$/i.test(name);

  const handleDownload = () => {
    if (onDownload) {
      onDownload();
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          backgroundImage: 'none',
          borderRadius: 2,
          overflow: 'hidden',
          maxHeight: '95vh',
          minHeight: '95vh'
        }
      }}
    >
      <DialogTitle sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="overline"
              color="primary"
              sx={{ fontWeight: 700, letterSpacing: 1.2, display: 'block', mb: 0.5, lineHeight: 1 }}
            >
              Xem trước tài liệu
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', wordBreak: 'break-all' }}>
              {name}
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="medium" sx={{ color: 'text.secondary', ml: 2, mt: -0.5 }}>
            <Close />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent
        sx={{
          p: 0,
          bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.black, 0.4) : 'grey.100',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '400px'
        }}
      >
        {isImage ? (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              p: 4,
              overflow: 'auto'
            }}
          >
            <Box
              component="img"
              src={url}
              alt={name}
              sx={{
                maxWidth: '100%',
                maxHeight: '75vh',
                objectFit: 'contain',
                borderRadius: 1,
                boxShadow: theme.shadows[10]
              }}
            />
          </Box>
        ) : isPdf ? (
          <Box sx={{ flex: 1, position: 'relative', width: '100%', height: 'calc(90vh - 160px)' }}>
            <iframe
              src={`${url}#view=FitH`}
              title={name}
              width="100%"
              height="100%"
              style={{ border: 'none', position: 'absolute', top: 0, left: 0 }}
            />
          </Box>
        ) : (
          <Stack spacing={2} alignItems="center" sx={{ p: 8, color: 'text.secondary', textAlign: 'center' }}>
            <Typography variant="h6">Không hỗ trợ xem trước định dạng tệp này.</Typography>
            <Button variant="contained" size="large" onClick={handleDownload} startIcon={<Download />}>
              Tải tệp xuống để xem
            </Button>
          </Stack>
        )}
      </DialogContent>

      <DialogActions
        sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', justifyContent: 'flex-end', gap: 1 }}
      >
        <Button onClick={onClose} color="inherit" sx={{ fontWeight: 600 }}>
          Đóng
        </Button>
        <Button onClick={handleDownload} variant="contained" startIcon={<Download />} color="primary" sx={{ fontWeight: 700, px: 3 }}>
          Tải về ngay
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FilePreviewDialog;
