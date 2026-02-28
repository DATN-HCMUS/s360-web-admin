import { store } from 'redux/store';
import { addNotification } from 'redux/slices/uiSlice';
import { generateId } from './helpers';

type NotificationType = 'success' | 'error' | 'warning' | 'info';

/**
 * Show notification using Redux store
 */
export const showNotification = (message: string, type: NotificationType = 'info', duration = 5000) => {
  const id = generateId();

  store.dispatch(
    addNotification({
      id,
      message,
      type,
      duration,
    })
  );

  // Auto remove notification after duration
  if (duration > 0) {
    setTimeout(() => {
      store.dispatch(addNotification({ id, message: '', type: 'info' }));
    }, duration);
  }
};

/**
 * Success notification helper
 */
export const notifySuccess = (message: string, duration?: number) => {
  showNotification(message, 'success', duration);
};

/**
 * Error notification helper
 */
export const notifyError = (message: string, duration?: number) => {
  showNotification(message, 'error', duration);
};

/**
 * Warning notification helper
 */
export const notifyWarning = (message: string, duration?: number) => {
  showNotification(message, 'warning', duration);
};

/**
 * Info notification helper
 */
export const notifyInfo = (message: string, duration?: number) => {
  showNotification(message, 'info', duration);
};
