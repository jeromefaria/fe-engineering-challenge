import { reactive } from 'vue';
import { TIMINGS } from '@/constants/pokemon';

/**
 * Composable for managing per-Pokemon share messages
 * Eliminates duplicate share message handling logic across components
 *
 * @returns {Object} Share message state and handler
 */
export function useShareMessages() {
  const shareMessages = reactive({});
  const shareMessageClasses = reactive({});

  /**
   * Handle share action for a Pokemon and manage feedback messages
   *
   * @param {Object} pokemon - Pokemon object to share
   * @param {Function} shareAction - Share action function from useSharePokemon
   * @param {Object} refs - Refs from useSharePokemon (shareMessage, shareMessageClass)
   * @param {boolean} isCaught - Whether the Pokemon is caught
   */
  const handleShare = async (pokemon, shareAction, refs, isCaught) => {
    const { shareMessage, shareMessageClass } = refs;

    try {
      await shareAction(pokemon, isCaught);
      // Copy the message from composable to per-pokemon tracking
      shareMessages[pokemon.name] = shareMessage.value;
      shareMessageClasses[pokemon.name] = shareMessageClass.value;

      setTimeout(() => (shareMessages[pokemon.name] = ''), TIMINGS.SHARE_MESSAGE_DURATION);
    } catch {
      shareMessages[pokemon.name] = 'Failed to share';
      shareMessageClasses[pokemon.name] = 'error';

      setTimeout(() => (shareMessages[pokemon.name] = ''), TIMINGS.SHARE_MESSAGE_DURATION);
    }
  };

  /**
   * Clear share message for a specific Pokemon
   *
   * @param {string} pokemonName - Name of the Pokemon
   */
  const clearShareMessage = pokemonName => (shareMessages[pokemonName] = '');

  return {
    shareMessages,
    shareMessageClasses,
    handleShare,
    clearShareMessage
  };
}
