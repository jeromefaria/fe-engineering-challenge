<template>
  <div id="app">
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <NetworkIndicator @retry-sync="handleRetrySync" />
    <header class="app-header">
      <div class="header-content">
        <nav class="nav" aria-label="Main navigation">
          <router-link to="/" class="nav-link" active-class="active" exact>
            All Pokémon
          </router-link>
          <router-link to="/my-pokedex" class="nav-link" active-class="active">
            My Pokédex
          </router-link>
        </nav>
        <button
          @click="cycleTheme"
          class="theme-toggle"
          :aria-label="`Switch theme. Current: ${theme}`"
          :title="`Theme: ${theme} (${effectiveTheme})`"
        >
          <span class="theme-icon" v-if="theme === 'light'">☀️</span>
          <span class="theme-icon" v-else-if="theme === 'dark'">🌙</span>
          <span class="theme-icon" v-else>🔄</span>
          <span class="theme-label">{{ themeLabel }}</span>
        </button>
      </div>
    </header>
    <main id="main-content" class="app-main">
      <router-view />
    </main>
    <NotificationContainer />
  </div>
</template>

<script setup>
import { watch, onMounted, computed } from 'vue';
import NotificationContainer from '@/components/NotificationContainer.vue';
import NetworkIndicator from '@/components/NetworkIndicator.vue';
import { useNetworkStatus } from '@/composables/useNetworkStatus';
import { usePokedexStore } from '@/stores/pokedex.store';
import { useNotification } from '@/composables/useNotification';
import { useTheme } from '@/composables/useTheme';

const { isOnline } = useNetworkStatus();
const store = usePokedexStore();
const { showSuccess, showError } = useNotification();
const { theme, effectiveTheme, cycleTheme } = useTheme();

const themeLabel = computed(() => {
  const labels = {
    light: 'Light',
    dark: 'Dark',
    auto: 'Auto',
  };
  return labels[theme.value] || theme.value;
});

/**
 * Process offline queue when connection is restored
 */
const processQueue = async () => {
  try {
    const results = await store.processOfflineQueue();
    if (results.success > 0) {
      showSuccess(`Synced ${results.success} offline action${results.success === 1 ? '' : 's'}`);
    }
    if (results.failed > 0) {
      showError(`Failed to sync ${results.failed} action${results.failed === 1 ? '' : 's'}`);
    }
  } catch (error) {
    console.error('[App] Error processing offline queue:', error);
    showError('Failed to sync offline changes');
  }
};

/**
 * Handle manual retry sync button
 */
const handleRetrySync = () => {
  processQueue();
};

// Watch for connection changes and auto-sync
watch(isOnline, (online, wasOnline) => {
  if (online && wasOnline === false) {
    console.log('[App] Connection restored, processing offline queue');
    // Delay slightly to ensure connection is stable
    setTimeout(processQueue, 1000);
  }
});

// Process queue on mount if online (in case of refresh with pending items)
onMounted(() => {
  if (isOnline.value) {
    setTimeout(processQueue, 2000);
  }
});
</script>

<style scoped>
#app {
  color: var(--color-text);
  display: flex;
  flex-direction: column;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: 100vh;
}

.app-header {
  background-color: var(--color-primary);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  color: white;
  padding: 1rem 1.5rem;
  position: sticky;
  top: 0;
  z-index: 50;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  gap: 1rem;
}

.nav {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.nav-link {
  border-bottom: 2px solid transparent;
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  padding-bottom: 0.2rem;
  text-decoration: none;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.nav-link:hover,
.nav-link.active {
  border-color: #f5f5f5;
}

.theme-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.15);
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-radius: var(--radius-md);
  color: white;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: all var(--transition-fast);
  backdrop-filter: blur(10px);
  white-space: nowrap;
}

.theme-toggle:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

.theme-toggle:active {
  transform: translateY(0);
}

.theme-icon {
  font-size: 1.125rem;
  display: flex;
  align-items: center;
}

.theme-label {
  font-weight: 600;
}

.app-main {
  box-sizing: border-box;
  flex-grow: 1;
  margin: 0 auto;
  max-width: 1200px;
  padding: 2rem 1rem;
  width: 100%;
}

/* Mobile Responsiveness */
@media (max-width: 640px) {
  .app-header {
    padding: 0.875rem 1rem;
  }

  .header-content {
    flex-direction: column;
    gap: 0.75rem;
  }

  .nav {
    width: 100%;
    justify-content: center;
    gap: 1.25rem;
  }

  .nav-link {
    font-size: 1rem;
  }

  .theme-toggle {
    width: 100%;
    justify-content: center;
    padding: 0.625rem 1rem;
  }

  .theme-label {
    display: inline;
  }
}

/* Small mobile adjustments */
@media (max-width: 380px) {
  .nav {
    gap: 1rem;
  }

  .nav-link {
    font-size: 0.9375rem;
  }

  .theme-toggle {
    padding: 0.5rem 0.875rem;
    font-size: 0.875rem;
  }

  .theme-icon {
    font-size: 1rem;
  }
}

/* Tablet and up - theme toggle on the right */
@media (min-width: 641px) {
  .header-content {
    flex-direction: row;
  }

  .nav {
    flex: 1;
    justify-content: center;
  }

  .theme-toggle {
    flex-shrink: 0;
  }
}
</style>
