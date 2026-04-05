import { Chip } from '@mui/material';
import { getPublishStatusColor, getPublishStatusIcon, getPublishStatusText } from '../utils/publishDateUtils';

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
  locale = 'en-US'
}: JobPublishStatusBadgeProps) => {
  const color = getPublishStatusColor(publishDate);
  const icon = getPublishStatusIcon(publishDate);
  const statusText = getPublishStatusText(publishDate, locale);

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
