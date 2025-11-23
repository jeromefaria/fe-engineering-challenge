/**
 * Pokémon Utility Functions
 * Helper functions for Pokémon-related operations
 *
 * @module utils/pokemon
 */

import { STAT_LABELS } from '@/constants/pokemon';

/**
 * Format stat label for display
 *
 * @param {string} statName - The stat name (e.g., 'hp', 'special-attack')
 * @returns {string} Formatted stat label (e.g., 'HP', 'Special Attack')
 */
export const formatStatLabel = statName =>
  STAT_LABELS[statName] || statName.charAt(0).toUpperCase() + statName.slice(1);
