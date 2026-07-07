import { useState, useEffect } from 'react';
import { Drawer, Box, Typography, IconButton, CircularProgress, Alert, Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useApplicationResumeUrlQuery } from '../hooks/useJobCandidates';

interface CvViewerDrawerProps {
  applicationId: string | null;
  candidateName?: string | null;
  open: boolean;
  onClose: () => void;
}

const DRAWER_WIDTH = 500;

export function CvViewerDrawer({ applicationId, candidateName, open, onClose }: CvViewerDrawerProps) {
  const { data, isLoading, isError, error } = useApplicationResumeUrlQuery(open ? applicationId : null);

  const [iframeBlocked, setIframeBlocked] = useState(false);

  // Reset iframe state whenever the presigned URL changes
  useEffect(() => {
    setIframeBlocked(false);
  }, [data?.presignedUrl]);

  // Debug logging
  useEffect(() => {
    if (!open) return;
    console.log('[CvViewerDrawer] opened', { applicationId, candidateName });
  }, [open, applicationId, candidateName]);

  useEffect(() => {
    console.log('[CvViewerDrawer] query state', {
      isLoading,
      isError,
      error: error ?? null,
      presignedUrl: data?.presignedUrl ?? null,
      contentType: data?.contentType ?? null,
      expiresAt: data?.expiresAt ?? null
    });
  }, [isLoading, isError, error, data]);

  // Use backend-reported contentType to decide renderer
  const isPdf = data?.contentType
    ? data.contentType === 'application/pdf'
    : data?.presignedUrl
      ? (() => {
          try {
            const ext = new URL(data.presignedUrl).pathname.split('.').pop()?.toLowerCase();
            return ext === 'pdf';
          } catch {
            return true; // assume PDF as safe default
          }
        })()
      : true;

  const viewerUrl =
    data?.presignedUrl && !isPdf
      ? `https://docs.google.com/viewer?url=${encodeURIComponent(data.presignedUrl)}&embedded=true`
      : (data?.presignedUrl ?? null);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{ zIndex: (theme) => theme.zIndex.modal + 1 }}
      PaperProps={{ sx: { width: DRAWER_WIDTH, display: 'flex', flexDirection: 'column' } }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1.5,
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Typography variant="subtitle1" fontWeight={600} noWrap>
          {candidateName ? `CV — ${candidateName}` : 'Xem CV'}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {viewerUrl && (
            <Button
              component="a"
              href={viewerUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              startIcon={<OpenInNewIcon fontSize="small" />}
              sx={{ textTransform: 'none', fontSize: '0.75rem' }}
            >
              Mở tab mới
            </Button>
          )}
          <IconButton onClick={onClose} size="small" edge="end">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {isLoading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <CircularProgress size={36} />
          </Box>
        )}

        {isError && (
          <Box sx={{ p: 3 }}>
            <Alert severity="error">Không thể tải CV. Vui lòng thử lại hoặc liên hệ hỗ trợ.</Alert>
          </Box>
        )}

        {iframeBlocked && viewerUrl && (
          <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="warning">Trình duyệt chặn hiển thị trực tiếp. Mở trong tab mới để xem.</Alert>
            <Button
              variant="outlined"
              component="a"
              href={data?.presignedUrl}
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<OpenInNewIcon />}
            >
              Mở CV trong tab mới
            </Button>
          </Box>
        )}

        {viewerUrl &&
          !isLoading &&
          !isError &&
          !iframeBlocked &&
          (isPdf ? (
            // Use <object> for PDF — more reliable than <iframe> for cross-origin PDFs
            <object key={viewerUrl} data={viewerUrl} type="application/pdf" style={{ width: '100%', height: '100%', border: 'none' }}>
              {/* Fallback if <object> fails (e.g. mobile / no PDF plugin) */}
              <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Alert severity="info">Trình duyệt không hỗ trợ xem PDF trực tiếp.</Alert>
                <Button
                  variant="contained"
                  component="a"
                  href={data?.presignedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<OpenInNewIcon />}
                >
                  Mở CV trong tab mới
                </Button>
              </Box>
            </object>
          ) : (
            // DOC/DOCX — Google Docs viewer
            <iframe
              key={viewerUrl}
              title="cv-viewer"
              src={viewerUrl}
              style={{ width: '100%', height: '100%', border: 'none' }}
              onError={() => {
                console.warn('[CvViewerDrawer] iframe load error', viewerUrl);
                setIframeBlocked(true);
              }}
            />
          ))}
      </Box>
    </Drawer>
  );
}
