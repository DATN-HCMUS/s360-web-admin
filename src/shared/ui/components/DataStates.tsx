import type { ReactNode } from 'react';
import Alert, { type AlertColor } from '@mui/material/Alert';
import Box, { type BoxProps } from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Stack, { type StackProps } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

interface DataLoadingStateProps extends Omit<StackProps, 'children' | 'title'> {
  message?: ReactNode;
}

export function DataLoadingState({ message = 'Loading data...', sx, ...rest }: DataLoadingStateProps) {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={1.25}
      sx={[
        {
          py: 6,
          px: 2,
          minHeight: 120
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...rest}
    >
      <CircularProgress size={24} />
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Stack>
  );
}

interface DataEmptyStateProps extends Omit<StackProps, 'children' | 'title'> {
  title?: ReactNode;
  message?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}

export function DataEmptyState({ title = 'No data available', message, action, icon, sx, ...rest }: DataEmptyStateProps) {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={1}
      sx={[
        {
          py: 6,
          px: 3,
          textAlign: 'center',
          minHeight: 120
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...rest}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          bgcolor: 'action.hover',
          color: 'text.secondary',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {icon ?? <InboxOutlinedIcon fontSize="small" />}
      </Box>
      <Typography variant="subtitle2" fontWeight={700}>
        {title}
      </Typography>
      {message ? (
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      ) : null}
      {action ?? null}
    </Stack>
  );
}

interface DataErrorStateProps extends Omit<BoxProps, 'children' | 'title'> {
  message: ReactNode;
  action?: ReactNode;
  severity?: AlertColor;
}

export function DataErrorState({ message, action, severity = 'error', sx, ...rest }: DataErrorStateProps) {
  return (
    <Box
      sx={[
        {
          p: 2
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...rest}
    >
      <Alert severity={severity} action={action}>
        {message}
      </Alert>
    </Box>
  );
}
