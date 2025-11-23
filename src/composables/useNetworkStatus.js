/**
 * 🌐 Network Status Composable
 * Provides reactive network online/offline status detection
 *
 * @module composables/useNetworkStatus
 */

import { ref, onMounted, onUnmounted } from 'vue';

// Shared state across all component instances
const isOnline = ref(navigator.onLine);
const connectionType = ref('unknown');
const effectiveType = ref('unknown');
const downlink = ref(null);
const rtt = ref(null);

// Track listeners to avoid duplicates
let listenersAttached = false;
let attachedWindow = null;
let attachedConnection = null;

/**
 * 📡 Network Status Hook
 * Monitors network connectivity and provides detailed connection information
 *
 * @returns {Object} Network status information
 * @returns {Ref<boolean>} return.isOnline - Whether the device is online
 * @returns {Ref<string>} return.connectionType - Type of connection (wifi, cellular, ethernet, etc.)
 * @returns {Ref<string>} return.effectiveType - Effective connection type (4g, 3g, 2g, slow-2g)
 * @returns {Ref<number>} return.downlink - Downlink speed in Mbps
 * @returns {Ref<number>} return.rtt - Round-trip time in milliseconds
 * @returns {Function} return.checkConnectivity - Manually check connectivity
 *
 * @example
 * const { isOnline, connectionType, effectiveType } = useNetworkStatus();
 *
 * watch(isOnline, (online) => {
 *   if (online) {
 *     console.log('Back online!');
 *   } else {
 *     console.log('Connection lost');
 *   }
 * });
 */
export const useNetworkStatus = () => {
  /**
   * Update connection information from Network Information API
   */
  const updateConnectionInfo = () => {
    const connection =
      navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    if (connection) {
      connectionType.value = connection.type || 'unknown';
      effectiveType.value = connection.effectiveType || 'unknown';
      downlink.value = connection.downlink || null;
      rtt.value = connection.rtt || null;
    } else {
      // Reset to defaults when Network Information API is not available
      connectionType.value = 'unknown';
      effectiveType.value = 'unknown';
      downlink.value = null;
      rtt.value = null;
    }
  };

  /**
   * Handle online event
   */
  const handleOnline = () => {
    isOnline.value = true;
    updateConnectionInfo();
    console.log('[NetworkStatus] Connection restored');
  };

  /**
   * Handle offline event
   */
  const handleOffline = () => {
    isOnline.value = false;
    connectionType.value = 'none';
    console.log('[NetworkStatus] Connection lost');
  };

  /**
   * Handle connection change (for Network Information API)
   */
  const handleConnectionChange = () => {
    updateConnectionInfo();
    console.log('[NetworkStatus] Connection changed:', {
      type: connectionType.value,
      effectiveType: effectiveType.value,
      downlink: downlink.value,
      rtt: rtt.value
    });
  };

  /**
   * Manually check connectivity by attempting to fetch a small resource
   * @returns {Promise<boolean>} Whether the connection is actually working
   */
  const checkConnectivity = async () => {
    if (!navigator.onLine) {
      return false;
    }

    try {
      // Try to fetch a small JSON from PokeAPI
      const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1', {
        method: 'HEAD',
        cache: 'no-cache',
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      return response.ok;
    } catch (error) {
      console.warn('[NetworkStatus] Connectivity check failed:', error.message);
      return false;
    }
  };

  /**
   * Attach event listeners
   */
  const attachListeners = () => {
    // Always sync with current navigator.onLine status
    isOnline.value = navigator.onLine;
    updateConnectionInfo();

    // Get current connection object
    const connection =
      navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    // Check if we need to re-attach listeners (window or connection changed, or first time)
    const needsReattach =
      !listenersAttached || attachedWindow !== window || attachedConnection !== connection;

    if (!needsReattach) return;

    // Detach old listeners if they exist
    if (listenersAttached) {
      detachListeners();
    }

    // Attach new listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Network Information API (not available in all browsers)
    if (connection) {
      connection.addEventListener('change', handleConnectionChange);
    }

    listenersAttached = true;
    attachedWindow = window;
    attachedConnection = connection;
  };

  /**
   * Detach event listeners
   */
  const detachListeners = () => {
    if (attachedWindow) {
      attachedWindow.removeEventListener('online', handleOnline);
      attachedWindow.removeEventListener('offline', handleOffline);
    }

    if (attachedConnection) {
      attachedConnection.removeEventListener('change', handleConnectionChange);
    }

    listenersAttached = false;
    attachedWindow = null;
    attachedConnection = null;
  };

  // Lifecycle hooks
  onMounted(() => {
    attachListeners();
  });

  onUnmounted(() => {
    detachListeners();
  });

  return {
    isOnline,
    connectionType,
    effectiveType,
    downlink,
    rtt,
    checkConnectivity
  };
};
