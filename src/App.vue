<template>
  <div id="app">
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <NetworkIndicator @retry-sync="handleRetrySync" />
    <header class="app-header">
      <nav class="nav" aria-label="Main navigation">
        <router-link to="/" class="nav-link" active-class="active" exact>All Pokémon</router-link>
        <router-link to="/my-pokedex" class="nav-link" active-class="active"
          >My Pokédex</router-link
        >
      </nav>
    </header>
    <main id="main-content" class="app-main">
      <router-view />
    </main>
    <NotificationContainer />
  </div>
</template>

<script setup>
import { watch, onMounted } from 'vue';
import NotificationContainer from '@/components/NotificationContainer.vue';
import NetworkIndicator from '@/components/NetworkIndicator.vue';
import { useNetworkStatus } from '@/composables/useNetworkStatus';
import { usePokedexStore } from '@/stores/pokedex.store';
import { useNotification } from '@/composables/useNotification';

const { isOnline } = useNetworkStatus();
const store = usePokedexStore();
const { showSuccess, showError } = useNotification();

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
  padding: 1rem;
}
.nav {
  display: flex;
  gap: 1.5rem;
  justify-content: center;
}
.nav-link {
  border-bottom: 2px solid transparent;
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  padding-bottom: 0.2rem;
  text-decoration: none;
  transition: border-color 0.3s ease;
}
.nav-link:hover,
.nav-link.active {
  border-color: #f5f5f5;
}
.app-main {
  box-sizing: border-box;
  flex-grow: 1;
  margin: 0 auto;
  max-width: 1200px;
  padding: 2rem 1rem;
  width: 100%;
}
</style>
