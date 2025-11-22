/**
 * 🎮 Pokémon Application Constants
 * Centralized constants for consistent values across the application
 */

// 📊 Stat label mappings
export const STAT_LABELS = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  speed: 'Speed',
  'special-attack': 'Special Attack',
  'special-defense': 'Special Defense'
};

// 💬 Share-related messages
export const SHARE_MESSAGES = {
  SUCCESS_NATIVE: 'Shared successfully!',
  SUCCESS_CLIPBOARD: 'Copied to clipboard!',
  ERROR_CANCELLED: 'Share cancelled',
  ERROR_FAILED: 'Failed to share',
  ERROR_CLIPBOARD: 'Failed to copy to clipboard'
};

// ⏱️ Timing constants
export const TIMINGS = {
  SHARE_MESSAGE_DURATION: 3000, // Duration to show share feedback message
  FADE_TRANSITION_DURATION: 300 // CSS transition duration
};

// 🎨 Share button error names (for error handling)
export const SHARE_ERROR_TYPES = {
  ABORT: 'AbortError',
  NOT_ALLOWED: 'NotAllowedError',
  NOT_SUPPORTED: 'NotSupportedError'
};

// 📏 Component sizing constants
export const POKEMON_CARD = {
  WIDTH: '220px',
  IMAGE_SIZE: '96px',
  BORDER_RADIUS: '10px'
};
