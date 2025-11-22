<template>
  <transition name="slide-down">
    <div
      v-if="showIndicator"
      class="network-indicator"
      :class="indicatorClass"
      role="status"
      aria-live="polite"
      :aria-label="ariaLabel"
    >
      <div class="indicator-content">
        <span class="indicator-icon" aria-hidden="true">{{ icon }}</span>
        <span class="indicator-message">{{ message }}</span>
        <span v-if="queueSize > 0" class="queue-badge" :aria-label="`${queueSize} actions queued`">
          {{ queueSize }}
        </span>
      </div>
      <button
        v-if="showRetry"
        type="button"
        class="indicator-action"
        @click="handleRetry"
        aria-label="Retry sync offline actions"
      >
        Sync
      </button>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useNetworkStatus } from '@/composables/useNetworkStatus';
import { useOfflineQueue } from '@/utils/offlineQueue';

const { isOnline, connectionType, effectiveType } = useNetworkStatus();
const { size, subscribe } = useOfflineQueue();

const showIndicator = ref(false);
const queueSize = ref(0);
const justCameOnline = ref(false);

// Subscribe to queue changes
onMounted(() => {
  subscribe(state => {
    queueSize.value = state.size;
  });

  // Initialize queue size
  queueSize.value = size();
});

const indicatorClass = computed(() => {
  if (!isOnline.value) return 'offline';
  if (queueSize.value > 0) return 'syncing';
  if (justCameOnline.value) return 'online';
  return 'online';
});

const icon = computed(() => {
  if (!isOnline.value) return '📡';
  if (queueSize.value > 0) return '🔄';
  if (justCameOnline.value) return '✅';
  return '🌐';
});

const message = computed(() => {
  if (!isOnline.value) {
    return 'Offline - Changes will sync when connected';
  }
  if (queueSize.value > 0) {
    return `${queueSize.value} action${queueSize.value === 1 ? '' : 's'} waiting to sync`;
  }
  if (justCameOnline.value) {
    return 'Back online';
  }

  // Show connection quality for slow connections
  if (effectiveType.value === 'slow-2g' || effectiveType.value === '2g') {
    return 'Slow connection detected';
  }

  return 'Online';
});

const ariaLabel = computed(() => {
  if (!isOnline.value) {
    return 'You are currently offline. Changes will be synchronized when connection is restored.';
  }
  if (queueSize.value > 0) {
    return `You have ${queueSize.value} pending action${queueSize.value === 1 ? '' : 's'} waiting to be synchronized.`;
  }
  return 'You are online';
});

const showRetry = computed(() => {
  return isOnline.value && queueSize.value > 0;
});

// Watch for online/offline changes
watch(isOnline, (online, wasOnline) => {
  if (online && wasOnline === false) {
    // Just came back online
    justCameOnline.value = true;
    showIndicator.value = true;

    // Hide "back online" message after 3 seconds
    setTimeout(() => {
      justCameOnline.value = false;
      if (queueSize.value === 0) {
        showIndicator.value = false;
      }
    }, 3000);
  } else if (!online) {
    // Went offline
    justCameOnline.value = false;
    showIndicator.value = true;
  }
});

// Watch for queue changes
watch(queueSize, newSize => {
  if (newSize > 0) {
    showIndicator.value = true;
  } else if (newSize === 0 && isOnline.value && !justCameOnline.value) {
    // Hide indicator after queue is empty
    setTimeout(() => {
      if (queueSize.value === 0) {
        showIndicator.value = false;
      }
    }, 2000);
  }
});

// Emit event to trigger queue processing
const emit = defineEmits(['retry-sync']);
const handleRetry = () => {
  emit('retry-sync');
};

// Show indicator on mount if offline or queue has items
onMounted(() => {
  if (!isOnline.value || queueSize.value > 0) {
    showIndicator.value = true;
  }
});
</script>

<style scoped>
.network-indicator {
  position: fixed;
  top: 60px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  font-size: 14px;
  font-weight: 500;
  min-width: 300px;
  max-width: 90vw;
  transition: all var(--transition-normal);
}

.indicator-content {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.indicator-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.indicator-message {
  flex: 1;
}

.queue-badge {
  background: rgba(0, 0, 0, 0.2);
  color: white;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 600;
  min-width: 24px;
  text-align: center;
}

.indicator-action {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 6px 12px;
  border-radius: var(--radius-md);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.indicator-action:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Indicator states */
.network-indicator.offline {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.network-indicator.online {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.network-indicator.syncing {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

/* Animations */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

.slide-down-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

/* Mobile responsive */
@media (max-width: 480px) {
  .network-indicator {
    top: 10px;
    min-width: 280px;
    padding: 10px 16px;
    font-size: 13px;
  }

  .indicator-icon {
    font-size: 16px;
  }
}
</style>
