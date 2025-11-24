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
  gap: var(--spacing-sm);
  max-width: 400px;
  pointer-events: none;
}

.notification {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  background: var(--gradient-card);
  border: 1px solid var(--color-border);
  border-left: 4px solid;
  pointer-events: auto;
  min-width: 300px;
  backdrop-filter: blur(10px);
  animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transition: all var(--transition-normal);
}

.notification:hover {
  box-shadow: var(--shadow-xl);
  transform: translateY(-2px);
}

.notification-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
}

.notification-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.notification-message {
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--color-text);
  flex: 1;
  font-weight: 500;
}

.notification-close {
  background: none;
  border: 2px solid transparent;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  color: var(--color-text-secondary);
  padding: var(--spacing-sm);
  margin-left: var(--spacing-md);
  flex-shrink: 0;
  min-width: 44px;
  min-height: 44px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.notification-close:hover {
  background: var(--color-border-light);
  color: var(--color-text);
}

.notification-close:focus-visible {
  outline: 2px solid var(--color-border-focus);
  outline-offset: -2px;
}

.notification-error {
  border-left-color: var(--color-primary);
  background: linear-gradient(135deg, var(--color-surface) 0%, var(--color-surface-elevated) 100%);
}

.notification-success {
  border-left-color: var(--color-success);
  background: linear-gradient(135deg, var(--color-surface) 0%, var(--color-surface-elevated) 100%);
}

.notification-warning {
  border-left-color: var(--pokemon-yellow);
  background: linear-gradient(135deg, var(--color-surface) 0%, var(--color-surface-elevated) 100%);
}

.notification-info {
  border-left-color: var(--color-info);
  background: linear-gradient(135deg, var(--color-surface) 0%, var(--color-surface-elevated) 100%);
}

.notification-enter-active,
.notification-leave-active {
  transition: all var(--transition-normal);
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
  transition: transform var(--transition-normal);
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

@media (max-width: 480px) {
  .notification-container {
    top: auto;
    bottom: 10px;
    right: 10px;
    left: 10px;
    max-width: none;
  }

  .notification {
    min-width: auto;
  }

  .notification-enter-from {
    opacity: 0;
    transform: translateY(100%);
  }

  .notification-leave-to {
    opacity: 0;
    transform: translateY(100%) scale(0.8);
  }

  @keyframes slideIn {
    from {
      transform: translateY(100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
}
</style>
