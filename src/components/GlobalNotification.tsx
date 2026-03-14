import { Alert, Stack } from '@mui/material';
import { useAppSelector, useAppDispatch } from 'redux/hooks';
import { removeNotification } from 'redux/slices/uiSlice';

export default function GlobalNotification() {
  const dispatch = useAppDispatch();
  const notifications = useAppSelector((state) => state.ui.notifications);

  if (notifications.length === 0) return null;

  return (
    <Stack
      spacing={1}
      sx={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 2000,
        width: { xs: 'calc(100% - 48px)', sm: 380 }
      }}
    >
      {notifications.map((n) => (
        <Alert
          key={n.id}
          severity={n.type}
          variant="filled"
          onClose={() => dispatch(removeNotification(n.id))}
          sx={{ boxShadow: 'none', borderRadius: 2 }}
        >
          {n.message}
        </Alert>
      ))}
    </Stack>
  );
}
