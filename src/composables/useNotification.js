/**
 * Notification Composable
 * Provides user-facing notification system for errors, success messages, etc.
 *
 * @module composables/useNotification
 */

import { ref, computed } from 'vue';
import { TIMINGS } from '@/constants/pokemon';

export const NOTIFICATION_TYPES = {
  ERROR: 'error',
  SUCCESS: 'success',
  INFO: 'info',
  WARNING: 'warning'
};

const notifications = ref([]);
let notificationIdCounter = 0;

/**
 * Composable for displaying user notifications
 * Provides methods to show and dismiss notifications
 *
 * @returns {Object} Notification methods and state
 * @returns {ComputedRef<Array>} return.notifications - List of active notifications
 * @returns {Function} return.showError - Show error notification
 * @returns {Function} return.showSuccess - Show success notification
 * @returns {Function} return.showInfo - Show info notification
 * @returns {Function} return.showWarning - Show warning notification
 * @returns {Function} return.dismiss - Dismiss a specific notification
 * @returns {Function} return.clearAll - Clear all notifications
 *
 * @example
 * const { showError, showSuccess } = useNotification()
 * showError('Failed to load data')
 * showSuccess('Pokémon caught successfully!')
 */
export const useNotification = () => {
  const show = (
    message,
    type = NOTIFICATION_TYPES.INFO,
    duration = TIMINGS.NOTIFICATION_DURATION
  ) => {
    const id = ++notificationIdCounter;
    const notification = {
      id,
      message,
      type,
      timestamp: Date.now()
    };

    notifications.value.push(notification);

    if (duration > 0) {
      setTimeout(() => dismiss(id), duration);
    }

    return id;
  };

  const showError = (message, duration = TIMINGS.NOTIFICATION_DURATION) =>
    show(message, NOTIFICATION_TYPES.ERROR, duration);

  const showSuccess = (message, duration = TIMINGS.NOTIFICATION_SUCCESS_DURATION) =>
    show(message, NOTIFICATION_TYPES.SUCCESS, duration);

  const showInfo = (message, duration = TIMINGS.NOTIFICATION_INFO_DURATION) =>
    show(message, NOTIFICATION_TYPES.INFO, duration);

  const showWarning = (message, duration = TIMINGS.NOTIFICATION_WARNING_DURATION) =>
    show(message, NOTIFICATION_TYPES.WARNING, duration);

  const dismiss = id => {
    const index = notifications.value.findIndex(n => n.id === id);
    if (index !== -1) {
      notifications.value = [
        ...notifications.value.slice(0, index),
        ...notifications.value.slice(index + 1)
      ];
    }
  };

  const clearAll = () => (notifications.value = []);

  return {
    notifications: computed(() => notifications.value),
    show,
    showError,
    showSuccess,
    showInfo,
    showWarning,
    dismiss,
    clearAll
  };
};
