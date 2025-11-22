/**
 * 🎮 Pokémon Application Constants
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
  FADE_TRANSITION_DURATION: 300 // CSS transition duration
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
  POKEMON_LIMIT: 49, // Number of Pokémon to fetch from API
  DEFAULT_OFFSET: 0
};

export const STORAGE_KEYS = {
  CAUGHT: 'mypokedex-caught',
  ALL: 'mypokedex-all',
  VIEW_MODE: 'mypokedex-view-mode'
};
