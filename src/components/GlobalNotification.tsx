import { Alert, Stack } from '@mui/material';
import { useNotificationStore } from 'shared/ui/stores/notificationStore';

export default function GlobalNotification() {
  const notifications = useNotificationStore((state) => state.notifications);
  const removeNotification = useNotificationStore((state) => state.removeNotification);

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
          onClose={() => removeNotification(n.id)}
          sx={{ boxShadow: 'none', borderRadius: 2 }}
        >
          {n.message}
        </Alert>
      ))}
    </Stack>
  );
}

