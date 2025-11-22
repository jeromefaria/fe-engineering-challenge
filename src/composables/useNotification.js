/**
 * 🔔 Notification Composable
 * Provides user-facing notification system for errors, success messages, etc.
 *
 * @module composables/useNotification
 */

import { ref, computed } from 'vue';

// Notification types
export const NOTIFICATION_TYPES = {
  ERROR: 'error',
  SUCCESS: 'success',
  INFO: 'info',
  WARNING: 'warning'
};

// Global notification state (shared across all instances)
const notifications = ref([]);
let notificationIdCounter = 0;

/**
 * 🔔 Composable for displaying user notifications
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
  /**
   * 📢 Show a notification
   *
   * @param {string} message - Notification message
   * @param {string} type - Notification type (error, success, info, warning)
   * @param {number} duration - Auto-dismiss duration in ms (0 = no auto-dismiss)
   * @returns {number} Notification ID
   */
  const show = (message, type = NOTIFICATION_TYPES.INFO, duration = 5000) => {
    const id = ++notificationIdCounter;
    const notification = {
      id,
      message,
      type,
      timestamp: Date.now()
    };

    notifications.value.push(notification);

    // Auto-dismiss after duration
    if (duration > 0) {
      setTimeout(() => dismiss(id), duration);
    }

    return id;
  };

  /**
   * ❌ Show error notification
   *
   * @param {string} message - Error message
   * @param {number} duration - Auto-dismiss duration in ms
   * @returns {number} Notification ID
   */
  const showError = (message, duration = 5000) => {
    return show(message, NOTIFICATION_TYPES.ERROR, duration);
  };

  /**
   * ✅ Show success notification
   *
   * @param {string} message - Success message
   * @param {number} duration - Auto-dismiss duration in ms
   * @returns {number} Notification ID
   */
  const showSuccess = (message, duration = 3000) => {
    return show(message, NOTIFICATION_TYPES.SUCCESS, duration);
  };

  /**
   * ℹ️ Show info notification
   *
   * @param {string} message - Info message
   * @param {number} duration - Auto-dismiss duration in ms
   * @returns {number} Notification ID
   */
  const showInfo = (message, duration = 4000) => {
    return show(message, NOTIFICATION_TYPES.INFO, duration);
  };

  /**
   * ⚠️ Show warning notification
   *
   * @param {string} message - Warning message
   * @param {number} duration - Auto-dismiss duration in ms
   * @returns {number} Notification ID
   */
  const showWarning = (message, duration = 4000) => {
    return show(message, NOTIFICATION_TYPES.WARNING, duration);
  };

  /**
   * 🗑️ Dismiss a specific notification
   *
   * @param {number} id - Notification ID to dismiss
   */
  const dismiss = id => {
    const index = notifications.value.findIndex(n => n.id === id);
    if (index > -1) {
      notifications.value.splice(index, 1);
    }
  };

  /**
   * 🧹 Clear all notifications
   */
  const clearAll = () => {
    notifications.value = [];
  };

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
