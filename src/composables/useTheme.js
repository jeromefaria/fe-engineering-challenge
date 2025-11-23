import { ref, watch, onMounted } from 'vue';
import { createStorageHelper } from '@/utils/storage';
import { logger } from '@/utils/logger';

const THEME_KEY = 'mypokedex-theme';
const themeStorage = createStorageHelper(THEME_KEY);

const theme = ref(null);
const effectiveTheme = ref('light');
let isInitialized = false;

/**
 * Composable for managing app theme (light/dark/auto)
 * @returns {Object} Theme management interface
 */
export function useTheme() {
  if (!isInitialized) {
    theme.value = themeStorage.load() || 'auto';
    isInitialized = true;
  }

  const getEffectiveTheme = () => {
    if (theme.value !== 'auto') return theme.value;

    return typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : 'light';
  };

  const applyTheme = () => {
    const newTheme = getEffectiveTheme();
    effectiveTheme.value = newTheme;
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const setTheme = newTheme => {
    if (!['light', 'dark', 'auto'].includes(newTheme)) {
      logger.warn(`Invalid theme: ${newTheme}`, 'useTheme');
      return;
    }

    theme.value = newTheme;
    themeStorage.save(newTheme);
    applyTheme();
  };

  const toggleTheme = () => {
    const current = effectiveTheme.value;
    setTheme(current === 'light' ? 'dark' : 'light');
  };

  const cycleTheme = () => {
    const order = ['light', 'dark', 'auto'];
    const currentIndex = order.indexOf(theme.value);
    const nextIndex = (currentIndex + 1) % order.length;

    setTheme(order[nextIndex]);
  };

  let mediaQuery = null;
  const handleSystemThemeChange = () => {
    if (theme.value === 'auto') applyTheme();
  };

  onMounted(() => {
    applyTheme();

    if (typeof window !== 'undefined' && window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', handleSystemThemeChange);
    }
  });

  watch(theme, applyTheme);

  return {
    theme,
    effectiveTheme,
    setTheme,
    toggleTheme,
    cycleTheme
  };
}
