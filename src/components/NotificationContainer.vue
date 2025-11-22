<template>
  <teleport to="body">
    <div
      class="notification-container"
      role="region"
      aria-live="polite"
      aria-atomic="true"
      aria-label="Notifications"
    >
      <transition-group name="notification">
        <div
          v-for="notification in notifications"
          :key="notification.id"
          :class="['notification', `notification-${notification.type}`]"
          role="alert"
        >
          <div class="notification-content">
            <span class="notification-icon" aria-hidden="true">{{
              getIcon(notification.type)
            }}</span>
            <span class="notification-message">{{ notification.message }}</span>
          </div>
          <button
            type="button"
            class="notification-close"
            @click="dismiss(notification.id)"
            :aria-label="`Close ${notification.type} notification: ${notification.message}`"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </transition-group>
    </div>
  </teleport>
</template>

<script setup>
import { useNotification, NOTIFICATION_TYPES } from '@/composables/useNotification';

const { notifications, dismiss } = useNotification();

const getIcon = type => {
  switch (type) {
    case NOTIFICATION_TYPES.ERROR:
      return '❌';
    case NOTIFICATION_TYPES.SUCCESS:
      return '✅';
    case NOTIFICATION_TYPES.WARNING:
      return '⚠️';
    case NOTIFICATION_TYPES.INFO:
    default:
      return 'ℹ️';
  }
};
</script>

<style scoped>
.notification-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 400px;
  pointer-events: none;
}

.notification {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  background: white;
  border-left: 4px solid;
  pointer-events: auto;
  min-width: 300px;
  animation: slideIn 0.3s ease-out;
}

.notification-content {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.notification-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.notification-message {
  font-size: 14px;
  line-height: 1.4;
  color: #333;
  flex: 1;
}

.notification-close {
  background: none;
  border: 2px solid transparent;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  color: #333;
  padding: 8px;
  margin-left: 12px;
  flex-shrink: 0;
  min-width: 44px;
  min-height: 44px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.notification-close:hover {
  background: rgba(0, 0, 0, 0.05);
}

.notification-close:focus-visible {
  outline: 2px solid var(--color-border-focus);
  outline-offset: -2px;
}

/* Notification types */
.notification-error {
  border-left-color: #ef4444;
  background: #fef2f2;
}

.notification-success {
  border-left-color: #10b981;
  background: #f0fdf4;
}

.notification-warning {
  border-left-color: #f59e0b;
  background: #fffbeb;
}

.notification-info {
  border-left-color: #3b82f6;
  background: #eff6ff;
}

/* Animations */
.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.notification-leave-to {
  opacity: 0;
  transform: translateX(100%) scale(0.8);
}

.notification-move {
  transition: transform 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Mobile responsive */
@media (max-width: 480px) {
  .notification-container {
    top: 10px;
    right: 10px;
    left: 10px;
    max-width: none;
  }

  .notification {
    min-width: auto;
  }
}
</style>
