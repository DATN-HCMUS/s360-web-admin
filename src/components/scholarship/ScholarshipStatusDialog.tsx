/* eslint-disable @typescript-eslint/no-explicit-any, mui-theme-tokens/no-hardcoded-border-radius */
import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Stack, Typography, Chip, TextField, Alert } from '@mui/material';
import { StudentScholarshipStatus } from 'types';
import { getStudentScholarshipStatusConfig } from 'utils/statusUtils';

interface ScholarshipStatusDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  studentName: string;
  targetStatus: StudentScholarshipStatus | null;
  feedback: string;
  setFeedback: (val: string) => void;
  isUpdating: boolean;
}

const ScholarshipStatusDialog: React.FC<ScholarshipStatusDialogProps> = ({
  open,
  onClose,
  onConfirm,
  studentName,
  targetStatus,
  feedback,
  setFeedback,
  isUpdating
}) => {
  const config = targetStatus ? getStudentScholarshipStatusConfig(targetStatus) : null;

  return (
    <Dialog open={open} onClose={() => !isUpdating && onClose()} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1, pt: 3 }}>
        <Typography variant="h3" fontWeight={700}>
          Xác nhận thay đổi trạng thái
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pb: 3 }}>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <Box>
            <Typography variant="body1" sx={{ mb: 1 }}>
              Bạn đang chuyển trạng thái hồ sơ của <strong>{studentName}</strong> sang:
            </Typography>
            {config && (
              <Chip
                label={config.label}
                color={config.color as any}
                size="medium"
                sx={{
                  fontWeight: 600,
                  bgcolor: config.color === 'default' ? 'grey.300' : `${config.color}.main`,
                  color: 'common.black'
                }}
              />
            )}
          </Box>

          <TextField
            label="Lời nhắn / Đánh giá (Feedback)"
            placeholder="Nhập lý do, góp ý hoặc yêu cầu bổ sung thông tin cho sinh viên..."
            multiline
            rows={5}
            fullWidth
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            disabled={isUpdating}
            autoFocus
            variant="outlined"
          />

          <Alert severity="info" variant="outlined" sx={{ py: 1 }}>
            Lời nhắn này sẽ được gửi đến sinh viên qua hệ thống thông báo.
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} disabled={isUpdating} variant="text" color="inherit" sx={{ mr: 1 }}>
          Hủy
        </Button>
        <Button
          variant="contained"
          color={config ? (config.color as any) : 'primary'}
          onClick={onConfirm}
          disabled={isUpdating}
          sx={{
            px: 4,
            py: 1,
            borderRadius: '10px',
            textTransform: 'none',
            fontSize: '1rem',
            fontWeight: 600
          }}
        >
          {isUpdating ? 'Đang cập nhật...' : 'Xác nhận'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ScholarshipStatusDialog;
