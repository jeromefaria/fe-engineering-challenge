/**
 * 🎮 Pokémon Utility Functions
 * Helper functions for Pokémon-related operations
 *
 * @module utils/pokemon
 */

import { STAT_LABELS } from '@/constants/pokemon';

/**
 * 📊 Format stat label for display
 * Returns formatted stat label from STAT_LABELS constant or capitalizes the stat name
 *
 * @param {string} statName - The stat name (e.g., 'hp', 'special-attack')
 * @returns {string} Formatted stat label (e.g., 'HP', 'Special Attack')
 *
 * @example
 * formatStatLabel('hp') // Returns: 'HP'
 * formatStatLabel('special-attack') // Returns: 'Special Attack'
 * formatStatLabel('unknown-stat') // Returns: 'Unknown-stat' (capitalized)
 */
export const formatStatLabel = statName => {
  return STAT_LABELS[statName] || statName.charAt(0).toUpperCase() + statName.slice(1);
};
