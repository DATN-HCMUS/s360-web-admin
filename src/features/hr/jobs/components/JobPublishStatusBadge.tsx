import { Chip } from '@mui/material';
import { getPublishStatusColor, getPublishStatusIcon, isJobPublished } from '../utils/publishDateUtils';
import { useTranslation } from 'react-i18next';

interface JobPublishStatusBadgeProps {
  publishDate?: string | null;
  variant?: 'filled' | 'outlined';
  size?: 'small' | 'medium';
  showIcon?: boolean;
  locale?: string;
}

/**
 * Displays job publish status badge
 * Shows 🟢 Published or 🟡 Scheduled for [date/time]
 */
export const JobPublishStatusBadge = ({
  publishDate,
  variant = 'filled',
  size = 'medium',
  showIcon = true,
  locale = 'vi-VN'
}: JobPublishStatusBadgeProps) => {
  const { t } = useTranslation();
  const color = getPublishStatusColor(publishDate);
  const icon = getPublishStatusIcon(publishDate);

  let statusText = '';
  if (!publishDate || isJobPublished(publishDate)) {
    statusText = t('job.statusPublished', 'Đã đăng');
  } else {
    const publishTime = new Date(publishDate);
    if (Number.isNaN(publishTime.getTime())) {
      statusText = t('job.statusPublished', 'Đã đăng');
    } else {
      const formattedDate = publishTime.toLocaleString(locale === 'vi-VN' ? 'vi-VN' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      statusText = t('job.statusScheduled', 'Lên lịch lúc {{time}}', { time: formattedDate });
    }
  }

  const label = showIcon ? `${icon} ${statusText}` : statusText;

  return (
    <Chip
      label={label}
      color={color}
      variant={variant}
      size={size}
      sx={{
        fontWeight: 500,
        fontSize: size === 'small' ? '0.75rem' : '0.875rem'
      }}
    />
  );
};

export default JobPublishStatusBadge;
