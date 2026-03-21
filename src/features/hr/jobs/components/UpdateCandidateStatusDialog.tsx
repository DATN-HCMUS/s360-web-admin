import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  CircularProgress,
  IconButton,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import { Close as CloseIcon } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import type { CandidateStatus } from '../model/types';

interface UpdateCandidateStatusDialogProps {
  open: boolean;
  currentStatus: CandidateStatus;
  onClose: () => void;
  onConfirm: (status: CandidateStatus) => void;
  isPending: boolean;
}

const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Đã ứng tuyển', color: '#2196F3', bg: '#E3F2FD' },
  waiting: { label: 'Chờ xét duyệt', color: '#FF9800', bg: '#FFF3E0' },
  passedcv: { label: 'Qua CV', color: '#9C27B0', bg: '#F3E5F5' },
  interview: { label: 'Phỏng vấn', color: '#00BCD4', bg: '#E0F7FA' },
  offer: { label: 'Offer', color: '#4CAF50', bg: '#E8F5E9' },
  rejected: { label: 'Từ chối', color: '#F44336', bg: '#FFEBEE' },
};

const STATUS_ORDER: CandidateStatus[] = ['applied', 'waiting', 'passedcv', 'interview', 'offer', 'rejected'];

export const UpdateCandidateStatusDialog = ({
  open,
  currentStatus,
  onClose,
  onConfirm,
  isPending,
}: UpdateCandidateStatusDialogProps) => {
  const theme = useTheme();
  const [selectedStatus, setSelectedStatus] = useState<CandidateStatus>(currentStatus);

  useEffect(() => {
    if (open) {
      setSelectedStatus(currentStatus);
    }
  }, [open, currentStatus]);

  const handleConfirm = () => {
    if (selectedStatus !== currentStatus) {
      onConfirm(selectedStatus);
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ pb: 1.5, pr: 6, fontWeight: 700 }}>
        Cập nhật trạng thái
        <IconButton
          onClick={onClose}
          disabled={isPending}
          sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <RadioGroup
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value as CandidateStatus)}
        >
          <Stack spacing={1}>
            {STATUS_ORDER.map((status) => {
              const cfg = STATUS_CONFIG[status];
              const isSelected = status === selectedStatus;

              return (
                <FormControlLabel
                  key={status}
                  value={status}
                  control={<Radio disabled={isPending} />}
                  label={
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flex: 1,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: isSelected ? cfg.bg : 'transparent',
                        border: `2px solid ${isSelected ? cfg.color : alpha(theme.palette.divider, 0.5)}`,
                        transition: 'all 0.2s',
                        cursor: isPending ? 'not-allowed' : 'pointer',
                        opacity: isPending ? 0.6 : 1,
                        '&:hover': !isPending && {
                          bgcolor: isSelected ? cfg.bg : alpha(cfg.bg, 0.2),
                          borderColor: cfg.color,
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          bgcolor: cfg.color,
                        }}
                      />
                      <Typography
                        variant="body2"
                        fontWeight={isSelected ? 600 : 500}
                        sx={{ color: isSelected ? cfg.color : 'text.primary' }}
                      >
                        {cfg.label}
                      </Typography>
                    </Box>
                  }
                  sx={{
                    m: 0,
                    '& .MuiFormControlLabel-label': {
                      flex: 1,
                      m: 0,
                    },
                  }}
                  disabled={isPending}
                />
              );
            })}
          </Stack>
        </RadioGroup>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 2 }}>
        <Button onClick={onClose} disabled={isPending}>
          Hủy
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          disabled={isPending || selectedStatus === currentStatus}
          startIcon={isPending ? <CircularProgress size={20} color="inherit" /> : undefined}
        >
          {isPending ? 'Đang cập nhật...' : 'Cập nhật'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
