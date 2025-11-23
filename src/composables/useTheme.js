import { ref, watch, onMounted } from 'vue';
import { createStorageHelper } from '@/utils/storage';

const THEME_KEY = 'mypokedex-theme';
const themeStorage = createStorageHelper(THEME_KEY);

// Shared state across all component instances
// Initialize lazily to avoid issues during testing
const theme = ref(null);
const effectiveTheme = ref('light');
let isInitialized = false;

/**
 * Composable for managing app theme (light/dark/auto)
 * @returns {Object} Theme management interface
 */
export function useTheme() {
  // Initialize theme on first use
  if (!isInitialized) {
    theme.value = themeStorage.load() || 'auto';
    isInitialized = true;
  }

  /**
   * Get the effective theme based on current theme setting
   * @returns {string} 'light' or 'dark'
   */
  const getEffectiveTheme = () => {
    if (theme.value === 'auto') {
      // Check if matchMedia is available (may not be in test environment)
      if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      return 'light'; // Default to light if matchMedia not available
    }
    return theme.value;
  };

  /**
   * Apply theme to document
   */
  const applyTheme = () => {
    const newTheme = getEffectiveTheme();
    effectiveTheme.value = newTheme;
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  /**
   * Set theme preference
   * @param {string} newTheme - 'light', 'dark', or 'auto'
   */
  const setTheme = (newTheme) => {
    if (!['light', 'dark', 'auto'].includes(newTheme)) {
      console.warn(`[useTheme] Invalid theme: ${newTheme}`);
      return;
    }
    theme.value = newTheme;
    themeStorage.save(newTheme);
    applyTheme();
  };

  /**
   * Toggle between light and dark (skips auto)
   */
  const toggleTheme = () => {
    const current = effectiveTheme.value;
    setTheme(current === 'light' ? 'dark' : 'light');
  };

  /**
   * Cycle through all theme options: light -> dark -> auto -> light
   */
  const cycleTheme = () => {
    const order = ['light', 'dark', 'auto'];
    const currentIndex = order.indexOf(theme.value);
    const nextIndex = (currentIndex + 1) % order.length;
    setTheme(order[nextIndex]);
  };

  // Watch for system theme changes when in auto mode
  let mediaQuery = null;
  const handleSystemThemeChange = () => {
    if (theme.value === 'auto') {
      applyTheme();
    }
  };

  // Initialize theme on mount
  onMounted(() => {
    applyTheme();

    // Only set up media query listener if available
    if (typeof window !== 'undefined' && window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', handleSystemThemeChange);
    }
  });

  // Watch theme changes
  watch(theme, applyTheme);

  return {
    theme,
    effectiveTheme,
    setTheme,
    toggleTheme,
    cycleTheme,
  };
}
