/* eslint-disable @typescript-eslint/no-explicit-any, mui-theme-tokens/no-hardcoded-border-radius */
import React from 'react';
import { Button, Tooltip, IconButton, Stack } from '@mui/material';
import { CheckCircle, Cancel, Refresh, EmojiEvents, Schedule } from '@mui/icons-material';
import { StudentScholarshipStatus } from 'types';

interface ScholarshipActionButtonsProps {
  status: StudentScholarshipStatus;
  userRole: string;
  onAction: (targetStatus: StudentScholarshipStatus) => void;
  orientation?: 'row' | 'column';
  variant?: 'icon' | 'button';
  size?: 'small' | 'medium' | 'large';
}

const ScholarshipActionButtons: React.FC<ScholarshipActionButtonsProps> = ({
  status,
  userRole,
  onAction,
  orientation = 'row',
  variant = 'button',
  size = 'medium'
}) => {
  if (userRole !== 'sponsor') return null;

  const renderActionButton = (
    label: string,
    targetStatus: StudentScholarshipStatus,
    color: any,
    icon: React.ReactNode,
    tooltip: string
  ) => {
    if (variant === 'icon') {
      return (
        <Tooltip title={tooltip} key={targetStatus}>
          <IconButton size={size as any} color={color} onClick={() => onAction(targetStatus)}>
            {icon}
          </IconButton>
        </Tooltip>
      );
    }

    return (
      <Button
        key={targetStatus}
        variant={
          targetStatus === StudentScholarshipStatus.UNDER_REVIEW ||
          targetStatus === StudentScholarshipStatus.APPROVED ||
          targetStatus === StudentScholarshipStatus.AWARDED
            ? 'contained'
            : 'outlined'
        }
        color={color}
        size={size as any}
        startIcon={icon}
        onClick={() => onAction(targetStatus)}
        sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
      >
        {label}
      </Button>
    );
  };

  return (
    <Stack direction={orientation} spacing={1} alignItems="center">
      {status === StudentScholarshipStatus.SUBMITTED &&
        renderActionButton(
          'Bắt đầu xét duyệt',
          StudentScholarshipStatus.UNDER_REVIEW,
          'info',
          <Schedule />,
          'Chuyển sang trạng thái đang xét duyệt'
        )}

      {(
        [
          StudentScholarshipStatus.SUBMITTED,
          StudentScholarshipStatus.UNDER_REVIEW,
          StudentScholarshipStatus.NEED_MODIFICATION
        ] as StudentScholarshipStatus[]
      ).includes(status) && (
        <>
          {renderActionButton(
            'Cần bổ sung',
            StudentScholarshipStatus.NEED_MODIFICATION,
            'warning',
            <Refresh />,
            'Yêu cầu sinh viên chỉnh sửa/bổ sung hồ sơ'
          )}
          {renderActionButton('Từ chối', StudentScholarshipStatus.REJECTED, 'error', <Cancel />, 'Từ chối hồ sơ này')}
          {renderActionButton(
            'Phê duyệt',
            StudentScholarshipStatus.APPROVED,
            'success',
            <CheckCircle />,
            'Chấp nhận hồ sơ và chuyển sang giai đoạn chuẩn bị trao'
          )}
        </>
      )}

      {status === StudentScholarshipStatus.APPROVED &&
        renderActionButton(
          'Trao học bổng',
          StudentScholarshipStatus.AWARDED,
          'success',
          <EmojiEvents />,
          'Xác nhận đã trao học bổng cho sinh viên'
        )}
    </Stack>
  );
};

export default ScholarshipActionButtons;
