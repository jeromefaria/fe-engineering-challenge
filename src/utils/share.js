/**
 * 📤 Share utility for Pokémon
 * Uses Web Share API with clipboard fallback
 *
 * @module utils/share
 */

import { SHARE_MESSAGES, SHARE_ERROR_TYPES } from '@/constants/pokemon';

/**
 * 🎮 Generate shareable text for a Pokémon
 * Creates a formatted text representation including stats and caught status
 *
 * @param {Object} pokemon - The Pokémon object
 * @param {string} pokemon.name - Pokémon name
 * @param {number} pokemon.height - Pokémon height
 * @param {number} pokemon.weight - Pokémon weight
 * @param {Array} pokemon.types - Array of type objects
 * @param {Array} pokemon.stats - Array of stat objects
 * @param {boolean} [isCaught=false] - Whether the Pokémon is caught
 * @returns {string} Formatted share text
 * @throws {TypeError} If pokemon object is invalid
 *
 * @example
 * const text = generatePokemonShareText(bulbasaur, true);
 * // Returns: "🎮 Pokémon: BULBASAUR\n✅ Caught!\n📊 Details:..."
 */
export function generatePokemonShareText(pokemon, isCaught = false) {
  // 🛡️ Input validation
  if (!pokemon || typeof pokemon !== 'object') {
    throw new TypeError('Invalid pokemon object');
  }

  if (!pokemon.name) {
    throw new TypeError('Pokemon must have a name');
  }

  // ✅ Status indicator with emoji
  const caughtStatus = isCaught ? '✅ Caught!' : '🔍 Not caught yet';

  // 🏷️ Type information
  const types = pokemon.types?.map(t => t.type.name).join(', ') || 'Unknown';

  // 📊 Stats formatting
  const stats =
    pokemon.stats?.reduce((acc, stat) => {
      const label = stat.stat.name.toUpperCase();
      acc += `\n ${label}: ${stat.base_stat}`;
      return acc;
    }, '') || '';

  return `🎮 Pokémon: ${pokemon.name.toUpperCase()}
${caughtStatus}

📊 Details:
  Height: ${pokemon.height}
  Weight: ${pokemon.weight}
  Types: ${types}${stats}

Shared from My Pokédex Tracker`;
}

/**
 * 🔗 Generate shareable URL for a Pokémon
 * Creates a deep link URL pointing to the specific Pokémon
 *
 * @param {Object} pokemon - The Pokémon object
 * @param {number|string} pokemon.id - Pokémon ID
 * @param {string} pokemon.name - Pokémon name (fallback if no ID)
 * @returns {string} Shareable URL
 * @throws {TypeError} If pokemon object is invalid
 *
 * @example
 * const url = generatePokemonShareUrl(pikachu);
 * // Returns: "https://example.com/#/pokemon/25"
 */
export function generatePokemonShareUrl(pokemon) {
  // 🛡️ Input validation
  if (!pokemon || typeof pokemon !== 'object') {
    throw new TypeError('Invalid pokemon object');
  }

  const baseUrl = window.location.origin;
  return `${baseUrl}/#/pokemon/${pokemon.id || pokemon.name}`;
}

/**
 * 📤 Share a Pokémon using Web Share API or clipboard fallback
 * 🎯 Priority: Tries native share first (mobile-friendly), falls back to clipboard
 * ⚡ Performance: Async operation with proper error handling
 *
 * @param {Object} pokemon - The Pokémon object
 * @param {boolean} [isCaught=false] - Whether the Pokémon is caught
 * @returns {Promise<Object>} Result object with success status and method used
 * @returns {boolean} return.success - Whether sharing succeeded
 * @returns {string} [return.method] - Method used ('native' or 'clipboard')
 * @returns {string} [return.error] - Error message if failed
 *
 * @example
 * // ✅ Successful share
 * const result = await sharePokemon(pikachu, true);
 * // Returns: { success: true, method: 'native' }
 *
 * @example
 * // ❌ User cancelled share
 * const result = await sharePokemon(bulbasaur);
 * // Returns: { success: false, error: 'Share cancelled' }
 *
 * @example
 * // 📋 Clipboard fallback
 * const result = await sharePokemon(charmander);
 * // Returns: { success: true, method: 'clipboard' }
 */
export async function sharePokemon(pokemon, isCaught = false) {
  // 🛡️ Input validation
  if (!pokemon || typeof pokemon !== 'object') {
    return {
      success: false,
      error: 'Invalid pokemon object'
    };
  }

  const shareText = generatePokemonShareText(pokemon, isCaught);
  const shareUrl = generatePokemonShareUrl(pokemon);

  const shareData = {
    title: `Pokémon: ${pokemon.name}`,
    text: shareText,
    url: shareUrl
  };

  // 📱 Try Web Share API first (mobile-friendly)
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return { success: true, method: 'native' };
    } catch (error) {
      // 🚫 User cancelled or error occurred
      if (error.name === SHARE_ERROR_TYPES.ABORT) {
        return { success: false, error: SHARE_MESSAGES.ERROR_CANCELLED };
      }
      // 🔄 Fall through to clipboard
    }
  }

  // 📋 Fallback to clipboard
  try {
    const fullText = `${shareText}\n\n${shareUrl}`;
    await navigator.clipboard.writeText(fullText);
    return { success: true, method: 'clipboard' };
  } catch (error) {
    return { success: false, error: SHARE_MESSAGES.ERROR_CLIPBOARD };
  }
}
