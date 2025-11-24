/**
 * Pokémon Application Constants
 * Centralized constants for consistent values across the application
 */

export const STAT_LABELS = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  speed: 'Speed',
  'special-attack': 'Special Attack',
  'special-defense': 'Special Defense'
};

export const SHARE_MESSAGES = {
  SUCCESS_NATIVE: 'Shared successfully!',
  SUCCESS_CLIPBOARD: 'Copied to clipboard!',
  ERROR_CANCELLED: 'Share cancelled',
  ERROR_FAILED: 'Failed to share',
  ERROR_CLIPBOARD: 'Failed to copy to clipboard'
};

export const TIMINGS = {
  SHARE_MESSAGE_DURATION: 3000, // Duration to show share feedback message
  NOTIFICATION_DURATION: 5000, // Duration to show notifications
  NOTIFICATION_SUCCESS_DURATION: 3000, // Duration for success notifications
  NOTIFICATION_INFO_DURATION: 4000, // Duration for info notifications
  NOTIFICATION_WARNING_DURATION: 4000, // Duration for warning notifications
  CONNECTION_RESTORE_DISPLAY: 3000, // Duration to show connection restored message
  QUEUE_EMPTY_HIDE_DELAY: 2000, // Delay before hiding empty queue indicator
  QUEUE_ITEM_DELAY: 100, // Delay between processing queue items
  NETWORK_SYNC_DELAY: 1000, // Delay before syncing after connection restored
  APP_QUEUE_INITIAL_DELAY: 2000, // Initial delay for queue processing on app mount
  FADE_TRANSITION_DURATION: 300, // CSS transition duration
  SEARCH_DEBOUNCE: 300 // Search input debounce duration
};

export const SHARE_ERROR_TYPES = {
  ABORT: 'AbortError',
  NOT_ALLOWED: 'NotAllowedError',
  NOT_SUPPORTED: 'NotSupportedError'
};

export const POKEMON_CARD = {
  WIDTH: '220px',
  IMAGE_SIZE: '96px',
  BORDER_RADIUS: '10px'
};

export const VIEW_MODES = {
  GRID: 'grid',
  TABLE: 'table'
};

export const API_CONFIG = {
  POKEMON_LIMIT: 96, // Number of Pokémon to fetch from API
  DEFAULT_OFFSET: 0
};

export const STORAGE_KEYS = {
  CAUGHT: 'mypokedex-caught',
  ALL: 'mypokedex-all',
  VIEW_MODE: 'mypokedex-view-mode'
};
